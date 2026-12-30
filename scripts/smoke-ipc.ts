if ((process.env.IPC_MODE ?? 'http').toLowerCase() !== 'redis') {
  console.error('IPC_MODE=http; Redis smoke test is not applicable and cannot mark Redis IPC ready.');
  process.exit(2);
}

console.error('Redis smoke test cannot pass yet: the gateway round-trip implementation is not active in this checkout.');
console.error('Do not set IPC_MODE=redis until the gateway can consume dash:commands and publish a signed response.');
process.exit(1);
