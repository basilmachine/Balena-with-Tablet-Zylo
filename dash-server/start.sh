#!/bin/bash
mkdir -p /data/dash-logs/dash_server
cp -r ./* /data/dash-logs/dash_server
adb kill-server
adb start-server
output=$(nmcli device wifi list | grep 'ELLA' | grep '*' | awk '{print $2}')
output2=${output,,}
word=$(arp -a | grep $output2 | cut -d' ' -f2)
word2="${word:1:-1}"
echo $word2
adb connect $word2:5000
adb reverse tcp:3000 tcp:80
adb reverse tcp:3001 tcp:3001
adb reverse tcp:3003 tcp:3003
npm start &
sleep 60
while true; do
  sleep 5
  adb reverse --list | grep "UsbFfs tcp:3000 tcp:80" && echo "Running" || adb reverse tcp:3000 tcp:80
  adb reverse --list | grep "UsbFfs tcp:3001 tcp:3001" && echo "Running" || adb reverse tcp:3001 tcp:3001
  adb reverse --list | grep "UsbFfs tcp:3003 tcp:3003" && echo "Running" || adb reverse tcp:3003 tcp:3003
done
