MicroQuest

Double-click Start MicroQuest.bat or open index.html in your browser.
No installation, Python, server, or internet connection is required.

Open a mission, write your code, and press Run code. Earn 100 XP once per
completed lesson. Progress and your drafts are saved in your browser when
storage is available. The eight foundation lessons unlock 30 advanced
lessons, ending in a complete weather station application.

The browser simulator supports the Python constructs used in these lessons,
including simulated Pin output and virtual timing. It is a teaching subset
of Python and MicroPython. Physical boards require their own firmware and
board-specific pin assignments. MicroQuest does not flash hardware.

Weather station
The course targets a standard Raspberry Pi Pico and a DHT22 sensor on GP15.
The Higher learning page contains wiring and deployment instructions.
After completing the final project, download the reference main.py for
comparison. You can also save your own editor code as main.py. Install the
matching MicroPython UF2 on the Pico, then use Thonny to save main.py to the
board. Test on real hardware and check your sensor's pin labels first.

References
https://www.raspberrypi.com/documentation/microcontrollers/micropython.html
https://docs.micropython.org/en/latest/esp8266/tutorial/dht.html

Project workshop
Six ESP32 builds include 18 blank-editor challenges and downloadable main.py
references. The drone twin and handheld controller use two classic ESP32 boards
over a local Wi-Fi access point. They are a bench-only teaching model and do
not drive flight motors. Use a dedicated, properly configured flight controller
for any actual aircraft. Wiring and setup are shown in each project.

ESP32 references
https://docs.micropython.org/en/latest/esp32/quickref.html
https://docs.micropython.org/en/latest/library/network.WLAN.html
