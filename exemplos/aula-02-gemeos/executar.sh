#!/bin/sh
cd "$(dirname "$0")" && rm -rf out && javac -encoding UTF-8 -d out $(find src -name '*.java') && java -Dstdout.encoding=UTF-8 -cp out app.Aplicacao
