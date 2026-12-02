/**
 * @format
 */

import React from 'react';
import {NativeModules} from 'react-native';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('../src/deviceInfo', () => ({
  getInstanceId: jest.fn().mockResolvedValue('test-instance-id'),
  getAndroidId: jest.fn().mockResolvedValue('test-android-id'),
}));

NativeModules.IntentData = {
  getIntentExtras: jest.fn().mockResolvedValue({}),
};

import App from '../App';

type Renderer = ReactTestRenderer.ReactTestRenderer;

function screenText(root: Renderer['root']) {
  return root
    .findAll(node => (node.type as unknown as string) === 'Text')
    .map(node => JSON.stringify(node.props.children))
    .join(' ');
}

async function press(root: Renderer['root'], label: string) {
  const target = root.findAll(
    node =>
      node.props.accessibilityLabel === label &&
      typeof node.props.onPress === 'function',
  )[0];

  expect(target).toBeTruthy();

  await ReactTestRenderer.act(async () => {
    target.props.onPress();
  });
}

test('renders the onboarding screen first', async () => {
  let renderer!: Renderer;

  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  expect(screenText(renderer.root)).toContain('Gold Rush');
  expect(screenText(renderer.root)).toContain('Get Started');
});

test('walks onboarding -> login -> register -> login -> home', async () => {
  let renderer!: Renderer;

  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  // Onboarding -> Login
  await press(renderer.root, 'Get Started');
  expect(screenText(renderer.root)).toContain('Welcome back');

  // Login -> Register
  await press(renderer.root, 'Create an account');
  expect(screenText(renderer.root)).toContain('Create account');

  // Register -> Login
  await press(renderer.root, 'Log in');
  expect(screenText(renderer.root)).toContain('Welcome back');

  // Login -> Home
  await press(renderer.root, 'Log In');
  expect(screenText(renderer.root)).toContain('CLAIM GOLD BAR');
});

test('register screen lands on home', async () => {
  let renderer!: Renderer;

  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  await press(renderer.root, 'Get Started');
  await press(renderer.root, 'Create an account');
  await press(renderer.root, 'Create Account');

  expect(screenText(renderer.root)).toContain('CLAIM GOLD BAR');
});