const S=(title,teach,example,task,fn,cases)=>({title,teach,example,task,check:functionCheck(fn,cases)});
const projects=[
  {id:"twin",title:"Drone digital twin",tag:"Wireless pair",desc:"Build the receiver for a simulated drone and test link loss.",
   gear:"Two classic ESP32 development boards, USB cables, and the handheld controller from the next project.",
   setup:"Flash the matching MicroPython firmware to the first ESP32. Save the downloaded program as main.py. It creates a local Wi-Fi access point and prints simulated X/Y commands in the serial shell. Pair it with the handheld controller. No motors are connected.",
   stages:[
     S("Limit a command","Clamp incoming values so the model stays inside its permitted range.","def level(n):\n    return max(0, min(10, n))","Define clamp_axis(x) limiting x to -100 through 100. Define only.","clamp_axis",[["print(clamp_axis(-130))\nprint(clamp_axis(35))\nprint(clamp_axis(120))","-100\n35\n100"]]),
     S("Check link age","A receiver must discard stale commands. Use a timeout in milliseconds.","def fresh(age):\n    return age <= 500","Define link_ok(age) returning True for ages from 0 through 600 ms. Define only.","link_ok",[["print(link_ok(-1))\nprint(link_ok(600))\nprint(link_ok(601))","False\nTrue\nFalse"]]),
     S("Neutral on link loss","A bench model should return to neutral when disabled or stale.","def output(value, enabled):\n    if enabled:\n        return value\n    return 0","Define effective_axis(x, enabled, age). Return x only when enabled and age is 0–600 ms, otherwise 0. Define only.","effective_axis",[["print(effective_axis(50, True, 100))\nprint(effective_axis(50, False, 100))\nprint(effective_axis(50, True, 601))","50\n0\n0"]])
   ]},
  {id:"controller",title:"Handheld controller",tag:"Wireless pair",desc:"Turn a joystick and enable button into wireless commands for the twin.",
   gear:"One classic ESP32, analog two-axis joystick, pushbutton, jumper wires, and the drone twin ESP32.",
   setup:"Connect joystick VCC to 3V3, GND to GND, X to GPIO34 and Y to GPIO35. Connect a momentary button between GPIO27 and GND. Start the twin first, then center the joystick and release the button while the controller starts. Hold the button to send commands. Change the shared Wi-Fi key in both files.",
   stages:[
     S("Add a joystick dead zone","Small changes around the center can be electrical noise.","def delta(raw, center):\n    return raw - center","Define dead_delta(raw, center). Return 0 when the absolute difference is below 3000, otherwise return the difference. Define only.","dead_delta",[["print(dead_delta(50100, 50000))\nprint(dead_delta(46000, 50000))","0\n-4000"]]),
     S("Gate the enable button","A controller should require a released button before enabling a command.","def allowed(ready, pressed):\n    return ready and pressed","Define can_enable(ready, pressed) returning True only when both are True. Define only.","can_enable",[["print(can_enable(False, True))\nprint(can_enable(True, True))\nprint(can_enable(True, False))","False\nTrue\nFalse"]]),
     S("Package a command","A versioned dictionary makes a small network message easy to validate.","def message(n):\n    return {\"count\": n}","Define make_command(seq, x, y, enabled) returning keys v (1), seq, x, y and enable. Define only.","make_command",[['p = make_command(3, 20, -10, True)\nprint(p["v"], p["seq"], p["x"], p["y"], p["enable"])',"1 3 20 -10 True"]])
   ]},
  {id:"weather",title:"ESP32 weather monitor",tag:"Sensors",desc:"Read temperature and humidity and reject invalid samples.",
   gear:"ESP32, DHT22 or AM2302, jumper wires and a 4.7–10 kΩ pull-up resistor for a bare sensor.",
   setup:"With power disconnected, wire VCC to 3V3, GND to GND and DATA to GPIO16. Add the pull-up between DATA and 3V3 if your module lacks one. Save main.py to the ESP32 and view the serial shell. Check the sensor's pin labels first.",
   stages:[
     S("Validate temperature","A range check helps reject corrupted sensor readings.","def valid(n):\n    return n >= 0 and n <= 10","Define valid_temp(t) for -40 to 80 inclusive. Define only.","valid_temp",[["print(valid_temp(-40))\nprint(valid_temp(80))\nprint(valid_temp(81))","True\nTrue\nFalse"]]),
     S("Validate humidity","Relative humidity is represented as a percentage.","def valid_level(n):\n    return n >= 0 and n <= 100","Define valid_humidity(h) for 0 to 100 inclusive. Define only.","valid_humidity",[["print(valid_humidity(0))\nprint(valid_humidity(65))\nprint(valid_humidity(101))","True\nTrue\nFalse"]]),
     S("Classify a sample","Keep display policy in a function so it can be tested separately.","def label(n):\n    if n > 10:\n        return \"HIGH\"\n    return \"LOW\"","Define humidity_label(h). Return \"HUMID\" for 80 or more, otherwise \"OK\". Define only.","humidity_label",[["print(humidity_label(79))\nprint(humidity_label(80))","OK\nHUMID"]])
   ]},
  {id:"light",title:"Analog light meter",tag:"Sensors",desc:"Convert an LDR voltage-divider reading into a relative light level.",
   gear:"ESP32, light-dependent resistor (LDR), 10 kΩ resistor, breadboard and wires.",
   setup:"Connect 3V3 → LDR → junction → 10 kΩ resistor → GND. Connect the junction to GPIO34. Save main.py and watch the serial shell while shading the LDR. The percentage is a relative ADC scale, not lux.",
   stages:[
     S("Scale an ADC reading","The ESP32 read_u16() result ranges from 0 to 65535.","def percent(n):\n    return n * 100 // 1000","Define light_percent(raw), mapping 0–65535 to integer 0–100. Define only.","light_percent",[["print(light_percent(0))\nprint(light_percent(32768))\nprint(light_percent(65535))","0\n50\n100"]]),
     S("Classify light","Thresholds turn a continuous reading into a useful label.","def state(n):\n    if n > 70:\n        return \"HIGH\"\n    return \"LOW\"","Define light_state(p): return \"DARK\" below 25, \"BRIGHT\" above 75, otherwise \"MID\". Define only.","light_state",[["print(light_state(24))\nprint(light_state(25))\nprint(light_state(75))\nprint(light_state(76))","DARK\nMID\nMID\nBRIGHT"]]),
     S("Smooth the signal","A short average reduces jitter from successive ADC readings.","def mean(a):\n    if len(a) == 0:\n        return 0\n    return sum(a) / len(a)","Define average_light(values), returning the mean or 0 for an empty list. Define only.","average_light",[["print(average_light([20, 30, 40]))\nprint(average_light([]))","30\n0"]])
   ]},
  {id:"dashboard",title:"Wi-Fi light dashboard",tag:"Networking",desc:"Serve live sensor readings to a browser on a local ESP32 access point.",
   gear:"The light-meter circuit, one ESP32, and a phone or computer with Wi-Fi.",
   setup:"Use the light-meter wiring on GPIO34. Save main.py to the ESP32, join the MicroQuest-Light Wi-Fi network using the key in the program, then open the IP printed in the serial shell. The page is local to the access point. Change the example key before use.",
   stages:[
     S("Route a request","A route maps a request path to a response. Reject unknown paths.","def route(path):\n    if path == \"/\":\n        return 200\n    return 404","Define route_status(path). Return 200 for / or /data and 404 for anything else. Define only.","route_status",[["print(route_status(\"/\"))\nprint(route_status(\"/data\"))\nprint(route_status(\"/missing\"))","200\n200\n404"]]),
     S("Describe the response","A content type tells the browser how to interpret a response.","def kind(path):\n    if path == \"/\":\n        return \"text/html\"\n    return \"text/plain\"","Define content_type(path), returning \"application/json\" for /data and \"text/html\" otherwise. Define only.","content_type",[["print(content_type(\"/data\"))\nprint(content_type(\"/\"))","application/json\ntext/html"]]),
     S("Package a reading","Return structured data before serializing it as JSON.","def payload(n):\n    return {\"count\": n}","Define light_payload(p) returning a dictionary with key light_pct and value p. Define only.","light_payload",[['print(light_payload(42)["light_pct"])',"42"]])
   ]},
  {id:"servo",title:"Desktop servo explorer",tag:"Actuators",desc:"Practice angle limits and PWM pulse calculations with a small bench servo.",
   gear:"ESP32, small hobby servo, suitable separate regulated servo power supply, and common ground.",
   setup:"Disconnect power before wiring. Connect servo signal to GPIO18, servo power to its rated external supply and join supply ground to ESP32 GND. Check the servo's voltage and pulse limits. Test unloaded on the bench. Do not power a servo from the ESP32 3V3 pin.",
   stages:[
     S("Clamp the angle","A bounded angle prevents an application from requesting positions outside its chosen range.","def bound(n):\n    return max(0, min(90, n))","Define clamp_angle(a) limiting a to 0 through 180. Define only.","clamp_angle",[["print(clamp_angle(-5))\nprint(clamp_angle(90))\nprint(clamp_angle(200))","0\n90\n180"]]),
     S("Map angle to pulse","A typical demonstration maps 0–180 degrees to 1000–2000 microseconds. Check your servo's specifications.","def pulse(a):\n    return 1000 + a * 500 // 90","Define pulse_us(angle) for angles 0–180, mapping to 1000–2000 microseconds using integer arithmetic. Define only.","pulse_us",[["print(pulse_us(0))\nprint(pulse_us(90))\nprint(pulse_us(180))","1000\n1500\n2000"]]),
     S("Calculate duty","At 50 Hz the period is 20,000 microseconds. Scale the pulse fraction to a 16-bit duty value.","def duty(pulse):\n    return pulse * 65535 // 20000","Define duty_u16(pulse) using a 20,000 μs period and 65535 as the maximum. Define only.","duty_u16",[["print(duty_u16(1000))\nprint(duty_u16(1500))\nprint(duty_u16(2000))","3276\n4915\n6553"]])
   ]}
];
