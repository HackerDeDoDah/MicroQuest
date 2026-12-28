// Each storyboard follows an input, a change, and an observable result.
const tutorialBoards = {
 "Hello, MicroPython":["console","Text in the program","print sends text","Console message"],
 "Variables & values":["store","Temperature 24","Name the value","Read the variable"],
 "Blink your first LED":["pin","GPIO output","Set high or low","LED changes"],
 "Loops & timing":["clock","Start a loop","Switch and wait","Repeat the pattern"],
 "Make decisions":["branch","Reading 70","Compare with 60","Choose High or Low"],
 "Read a digital input":["pin","Button input","Read pin value","Get 0 or 1"],
 "Write a function":["function","Pass a number","Double it","Return the result"],
 "LED signal project":["clock","Start a pulse","Wait 100 ms","Turn off and repeat"],
 "Convert temperature units":["formula","Celsius value","Multiply, divide, add","Fahrenheit value"],
 "Index a reading list":["list","Three readings","Select index 1","Second reading"],
 "Accumulate a total":["list","Series of readings","Add each value","Running total"],
 "Model a weather record":["table","Temperature and humidity","Assign named keys","One weather record"],
 "Update a record":["table","Existing record","Change one key","Updated record"],
 "Filter sensor readings":["branch","Candidate reading","Check valid range","Keep valid values"],
 "Functions with parameters":["function","Pass Celsius","Apply conversion","Return Fahrenheit"],
 "Default settings":["function","Optional argument","Choose supplied or default","Calculate result"],
 "Return a structured result":["table","Two measurements","Build named fields","Return a dictionary"],
 "Handle a failed operation":["branch","Try a division","Check for an error","Return a safe result"],
 "Stop a search early":["list","Scan the values","Find a valid item","Exit the loop"],
 "Validate multiple conditions":["branch","Temperature and humidity","Check both ranges","True or False"],
 "Drive a status pin":["pin","Temperature reading","Compare threshold","Set GPIO level"],
 "Read a DHT22 sensor":["sensor","DHT22 on GPIO 15","Measure once","Read temperature and humidity"],
 "Respect sensor timing":["clock","Take a measurement","Wait at least 2 seconds","Take the next reading"],
 "Measure elapsed time":["clock","Capture start tick","Wait briefly","Compare ticks safely"],
 "Collect a sample history":["list","Read a temperature","Append to history","Display the list"],
 "Smooth noisy readings":["formula","Several samples","Sum and count","Average the values"],
 "Configure the application":["store","Pin and interval","Name the settings","Reuse constants"],
 "Format a readable report":["console","Numeric readings","Format decimal places","Labeled text"],
 "Separate sensor acquisition":["function","Sensor object","Read in a function","Return a sample"],
 "Recover from sensor errors":["branch","Attempt a sensor read","Handle an error","Return a value or None"],
 "Serialize a CSV row":["console","Weather record","Format two values","Comma-separated row"],
 "Add an alert policy":["branch","Temperature sample","Compare with threshold","Return a status"],
 "Specify valid samples":["branch","Weather record","Check both ranges","Accept or reject"],
 "Acquire and validate":["sensor","Measure sensor","Validate the record","Return sample or None"],
 "Retry a failed read":["clock","Attempt a read","Wait before retrying","Return result or None"],
 "Schedule a station cycle":["clock","Read the sensor","Report the sample","Wait for next cycle"],
 "Weather station dry run":["sensor","Set up the station","Test finite cycles","Inspect reports and errors"],
 "Deploy your weather station":["sensor","Configure hardware","Run the station loop","Report and wait"]
};

// Project boards follow the order of projects and their three challenges.
const projectTutorialBoards = [
 [
  ["formula","Axis command","Limit the range","Clamped value"],
  ["clock","Time since command","Compare with timeout","Fresh or stale"],
  ["branch","Command and link age","Check enabled and fresh","Value or neutral"]
 ],[
  ["formula","Raw and center values","Remove small changes","Joystick delta"],
  ["branch","Ready and pressed","Check both conditions","Enable decision"],
  ["table","Sequence and axes","Group command fields","Command record"]
 ],[
  ["branch","Temperature","Check allowed range","Valid or invalid"],
  ["branch","Humidity","Check 0 to 100","Valid or invalid"],
  ["branch","Humidity reading","Compare with 80","Status label"]
 ],[
  ["formula","Raw ADC reading","Scale to percentage","Relative light level"],
  ["branch","Light percentage","Compare thresholds","Dark, mid or bright"],
  ["formula","List of light readings","Calculate the mean","Smoothed reading"]
 ],[
  ["branch","Request path","Match known paths","Response status"],
  ["branch","Response path","Choose content type","Type label"],
  ["table","Light percentage","Name the field","Payload record"]
 ],[
  ["formula","Requested angle","Limit to range","Safe angle"],
  ["formula","Angle in degrees","Map to pulse width","Microseconds"],
  ["formula","Pulse width","Divide by period","Duty value"]
 ]
];
