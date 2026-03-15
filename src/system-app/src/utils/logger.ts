let isDevelopment = process.env.NODE_ENV === 'production' ? false : true;

export function log<T extends [string, ...any[]], R extends any>(returnValue: R, ...args: T): R {
  if (isDevelopment) {
    console.log("[SERVER]", ...args);
    return returnValue;
  } else {
    // In production, we might want to write logs to a file or use a logging library.
    return returnValue;
  }
}
