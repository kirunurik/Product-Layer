#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p glass/frames build/glass
g++ -std=c++17 -O3 -march=native -ffast-math -fopenmp glass/glass.cpp -o build/glass/glass -l:libwebp.so.7
build/glass/glass "${1:-0}" "${2:-89}" "${3:-864}" "${4:-2}" "${5:-glass/frames}"
