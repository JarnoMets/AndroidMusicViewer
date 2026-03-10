#!/usr/bin/env python3
import os
import sys
import subprocess
import time

CHUNKS_DIR = "temp_chunks"
CHUNK_SIZE = 48 * 1024 * 1024  # 48MB chunks to stay safe under 64MB

def run_command(cmd):
    print(f"Running: {cmd}")
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"Error: {result.stderr}")
        return False, result.stderr
    return True, result.stdout

def split_and_push(apk_path, target_path="/data/local/tmp/app_combined.apk"):
    if not os.path.exists(apk_path):
        print(f"File not found: {apk_path}")
        return

    file_size = os.path.getsize(apk_path)
    print(f"File size: {file_size / 1024 / 1024:.2f} MB")

    if not os.path.exists(CHUNKS_DIR):
        os.makedirs(CHUNKS_DIR)

    # Clean up previous chunks on device
    run_command("adb shell rm -rf /data/local/tmp/chunks")
    run_command("adb shell mkdir -p /data/local/tmp/chunks")

    chunk_names = []
    with open(apk_path, "rb") as f:
        chunk_num = 0
        while True:
            chunk_data = f.read(CHUNK_SIZE)
            if not chunk_data:
                break
            
            chunk_name = f"chunk_{chunk_num:03d}"
            chunk_local_path = os.path.join(CHUNKS_DIR, chunk_name)
            chunk_remote_path = f"/data/local/tmp/chunks/{chunk_name}"
            
            with open(chunk_local_path, "wb") as chunk_file:
                chunk_file.write(chunk_data)
            
            print(f"Pushing {chunk_name} ({len(chunk_data) / 1024 / 1024:.2f} MB)...")
            success, err = run_command(f"adb push {chunk_local_path} {chunk_remote_path}")
            if not success:
                print("Failed to push chunk. Retrying once...")
                time.sleep(1)
                success, err = run_command(f"adb push {chunk_local_path} {chunk_remote_path}")
                if not success:
                    print("Critical failure.")
                    return

            chunk_names.append(chunk_remote_path)
            chunk_num += 1

    # Combine on device
    print("Combining chunks on device...")
    combine_cmd = f"adb shell 'cat {' '.join(chunk_names)} > {target_path}'"
    run_command(combine_cmd)

    # Verify size
    success, output = run_command(f"adb shell ls -l {target_path}")
    print(f"Verification: {output}")
    
    # Install
    print("Installing...")
    run_command(f"adb shell pm install -r {target_path}")
    
    # Cleanup local
    for f in os.listdir(CHUNKS_DIR):
        os.remove(os.path.join(CHUNKS_DIR, f))
    os.rmdir(CHUNKS_DIR)
    
    print("Done!")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: split_push.py <path_to_apk>")
    else:
        split_and_push(sys.argv[1])
