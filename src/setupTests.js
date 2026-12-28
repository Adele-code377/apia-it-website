// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// jsdom ne fournit pas TextEncoder, dont React Router 7 a besoin.
import { TextEncoder } from "util";
global.TextEncoder = TextEncoder;

// jsdom ne sait pas dessiner : le fond animé se désactive dans les tests.
HTMLCanvasElement.prototype.getContext = () => null;
