# Instance ID Integration for Application Sealing

## Summary

We evaluated whether the AppSealing wrapper should independently reproduce the logic used by `react-native-device-info.getInstanceId()`.

The recommendation is **not to copy the implementation as an independent resolver**. Instead, AppSealing should support a **custom parameter stored in the application's `SharedPreferences`** and read it during the wrapper/sealing process.

AppSealing is wrapper-based: the customer supplies an APK and receives a secured APK. There is no SDK initializer or application-code integration step that can be required. A documented `SharedPreferences` contract is therefore a better fit and is independent of React Native or any other application framework.

## Current behavior

On Android, `react-native-device-info.getInstanceId()` currently follows this general flow:

1. Read `instanceId` from the library's private `SharedPreferences`.
2. Try legacy Firebase Instance ID APIs.
3. Try legacy Google Play Services Instance ID APIs.
4. If neither is available, generate a random UUID.
5. Persist the result in the library's preferences.
6. Return the cached value on subsequent calls.

The exact behavior depends on the installed library version and available dependencies.

## Why independently copying the logic is unreliable

### 1. The fallback UUID is storage-dependent

If the resolver cannot obtain an ID from a Google service, it generates a random UUID. Two independent resolvers can therefore produce different values:

```text
React Native resolver: A
Sealing SDK resolver:  B
```

They will only match if both resolvers read and write the same preference file, key, and value.

### 2. SharedPreferences are not automatically shared by library name

A native SDK running in the same application can technically access application `SharedPreferences`, but it must know the exact storage contract:

- preference file name;
- key name;
- value type and format;
- application context;
- initialization timing.

Reading a key named `instanceId` is not sufficient if the SDK uses a different preference file.

### 3. The React Native library implementation is not a public storage contract

The preferences file, key, fallback behavior, and legacy API calls are implementation details of `react-native-device-info`. They may change between versions without being a stable interoperability guarantee.

Making the sealing SDK depend on those details creates a version-coupling problem:

```text
Application update -> device-info implementation changes -> sealing value may differ
```

### 4. Firebase and Google Play Services behavior can differ

The SDK and the application may have different dependency graphs, initialization order, or service availability. Even when both use Google APIs, they should not be assumed to resolve the same identifier under every configuration.

### 5. App sealing can change runtime behavior

Application sealing may introduce protection, virtualization, obfuscation, encrypted storage, or altered initialization behavior. An SDK should not depend on discovering another library's private storage or reverse-engineering its runtime behavior.

Normal Android API access may still work, but that is not a sufficient interoperability guarantee.

### 6. Bank Mega device ID generation

The Bank Mega implementation creates its application device ID by applying CRC32 to the value returned by `getInstanceId()`:

```text
device_id = CRC32(getInstanceId())
```

The original `getInstanceId()` value is the source identifier. The resulting CRC32 value is used as the application-facing `device_id` value. This means the implementation does not independently generate another device identifier; it derives the value from the same instance ID already managed by the application.

For AppSealing compatibility, the application should make the canonical `getInstanceId()` value available through the agreed `SharedPreferences` parameter. The wrapper can then read the value and apply the same documented hash operation when it needs to create or compare `device_id`.

## Recommended approach: a custom sealing parameter in SharedPreferences

Define a documented custom parameter for the AppSealing wrapper, for example:

```text
CUSTOM_INSTANCE_ID
```

The host application obtains the desired identifier and stores it before the APK is sealed. AppSealing reads the value from the application's `SharedPreferences` at runtime.

Example flow:

```text
Application
  -> obtains instance ID
  -> writes CUSTOM_INSTANCE_ID to SharedPreferences
  -> AppSealing wrapper reads the value
  -> AppSealing uses the value
```

Example pseudocode:

```kotlin
val instanceId = DeviceInfoProvider.getInstanceId()
getSharedPreferences("appsealing", Context.MODE_PRIVATE)
    .edit()
    .putString("CUSTOM_INSTANCE_ID", instanceId)
    .apply()
```

The exact preference file and key names are implementation-specific, but the contract must be explicit and version-independent. AppSealing should use Android's standard `SharedPreferences` API rather than depending on a React Native bridge or SDK initializer.

## Advantages of the custom parameter

### Deterministic

Both the application and the sealing SDK use the same value because the application supplies it directly.

### Version-independent

The SDK does not need to track private implementation changes in `react-native-device-info`.

### Compatible with React Native

The value can be created by React Native, native Android, Flutter, Unity, or another framework. Each customer only needs to write the agreed key/value to `SharedPreferences`; AppSealing does not need framework-specific integration.

### Compatible with application policy

The customer can choose whether the parameter is based on:

- `getInstanceId()`;
- `Settings.Secure.ANDROID_ID`;
- an application-generated identifier;
- a backend-issued identifier;
- another documented application identity.

### Safer under sealing

The wrapper reads one explicit, documented value instead of depending on another library's private preferences or implementation details.

### Easier to test and support

The integration can be tested with a known value:

```text
CUSTOM_INSTANCE_ID = test-instance-123
```

This makes logs, validation, support cases, and upgrade testing easier.

## Proposed contract

The sealing SDK should document the following:

| Item | Recommendation |
|---|---|
| Parameter name | Stable, documented name such as `CUSTOM_INSTANCE_ID` |
| Type | UTF-8 string |
| Required | State whether it is required or optional |
| Maximum length | Define and validate a limit |
| Empty value | Reject or define explicit behavior |
| Character set | Prefer a documented safe character set |
| Timing | Write it before the first AppSealing-protected operation |
| Persistence | Host application owns persistence; AppSealing reads it |
| Logging | Never log the raw identifier in production |
| Privacy | Document whether the value is personal or device-linked data |
| Failure behavior | Fail closed, fail open, or use a documented fallback |

## Suggested validation

The sealing SDK should validate the parameter at its boundary:

```text
missing parameter -> clear integration error
empty parameter   -> clear validation error
invalid format   -> clear validation error
valid parameter   -> store/use it for the sealing operation
```

If AppSealing needs a compact comparison value, it should use the same documented CRC32 operation as the Bank Mega implementation: `CRC32(getInstanceId())`.

## Bank Mega integration example

The Bank Mega integration follows the same general pattern:

1. Obtain the application instance identifier using the application's chosen resolver.
2. Store the canonical identifier in application preferences.
3. Calculate a compact hash/check value from that identifier, such as CRC32 where that is part of the agreed contract.
4. Use the value for matching or correlation with the protected application.

The important point is that the application supplies and persists the source value first. The hash is derived from that same value; it is not an independent device identifier and does not make two separate UUID generators agree.

## Decision

**Adopt a custom `SharedPreferences` parameter rather than independently copying `getInstanceId()` inside the AppSealing wrapper.**

Copying the logic can be made to work only by sharing an explicitly defined native resolver and storage contract. That is a larger and more fragile integration than reading one documented application preference directly.

The preferred architecture is:

```text
Application-owned identity
        |
        +--> React Native / application features
        |
        +--> SharedPreferences: CUSTOM_INSTANCE_ID
                         |
                         +--> AppSealing wrapper
```

This keeps identity ownership in the application, works with a drag-and-drop APK sealing workflow, and avoids depending on private library behavior or a specific technology stack.

## Alternatives considered

### Independent duplicate resolver

**Rejected for the default integration.** It can generate a different UUID and creates dependency on private storage and legacy APIs.

### Read `react-native-device-info` preferences directly

**Rejected.** It couples the wrapper to an internal file/key contract and may be affected by library updates or sealing behavior.

### Shared native resolver used by both components

**Viable for a tightly controlled native architecture.** This is the strongest option when the customer owns both integrations and can ship one canonical resolver. It is more invasive than a custom parameter and less convenient for general SDK consumers.

### Custom sealing parameter

**Recommended.** Explicit, deterministic, testable, framework-independent, and compatible with APK-only wrapping.

## Final recommendation

Implement and document a custom `SharedPreferences` parameter for the AppSealing wrapper. Require the customer application to write the canonical instance ID to the agreed preference file/key. AppSealing should validate and read that value at runtime, without requiring an SDK initializer, React Native integration, or another framework-specific hook.

> A copied algorithm is not a shared identity. A shared value passed through a documented contract is.

Skipped: direct preference-file coupling; add only when a single shared native resolver is explicitly part of the product architecture.
