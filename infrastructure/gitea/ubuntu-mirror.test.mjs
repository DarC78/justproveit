import test from 'node:test';
import assert from 'node:assert/strict';
import {mirrorSourceText} from './ubuntu-mirror.mjs';
test('fallback preserves suites and Ubuntu signing keys in Deb822 and legacy sources',()=>{
 const input='Types: deb\nURIs: http://archive.ubuntu.com/ubuntu\nSuites: noble noble-updates noble-backports\nComponents: main universe\nSigned-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\n\nTypes: deb\nURIs: https://security.ubuntu.com/ubuntu\nSuites: noble-security\nSigned-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\n';
 const output=mirrorSourceText(input);assert.equal(output,input.replaceAll('http://archive.ubuntu.com/ubuntu','https://mirrors.edge.kernel.org/ubuntu').replaceAll('https://security.ubuntu.com/ubuntu','https://mirrors.edge.kernel.org/ubuntu'));
 const legacy='deb [signed-by=/usr/share/keyrings/ubuntu-archive-keyring.gpg] http://security.ubuntu.com/ubuntu noble-security main';assert.ok(mirrorSourceText(legacy).includes('] https://mirrors.edge.kernel.org/ubuntu noble-security main'));
});
test('unrelated repositories, lookalike domains and already-selected mirror stay unchanged',()=>{
 for(const source of ['https://packages.microsoft.com/ubuntu/24.04/prod','http://archive.ubuntu.com.evil.invalid/ubuntu','https://mirrors.edge.kernel.org/ubuntu'])assert.equal(mirrorSourceText(source),source);
});
