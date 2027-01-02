FROM ubuntu:24.04
RUN apt-get update && apt-get install -y --no-install-recommends g++ ffmpeg python3
WORKDIR /film
COPY . /film
RUN tools/build.sh
