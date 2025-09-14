document.addEventListener("DOMContentLoaded", function () {
  const verbInput = document.getElementById("verb-input");
  const nounInput = document.getElementById("noun-input");

  let tgo = 1200;   // Time to Go in seconds
  let tui = 600;    // Time Until Ignition
  let crd = 45000;  // Crossrange Distance
  let v06Active = false;
  let intervalId = null;

  let v05n09Count = 0;

  let activeInput = null;

  // Track focused input
  [verbInput, nounInput].forEach(input => {
    input.addEventListener('focus', () => {
      activeInput = input;
    });
  });

  // Mapping of buttons to verb/noun combos for glowing
  const lightConditions = {};

  const keypadButtons = document.querySelectorAll(".new-buttons input[type='button']");

  keypadButtons.forEach(button => {
    button.addEventListener("click", () => {
      // Animate button press
      button.classList.add("pressed");
      setTimeout(() => button.classList.remove("pressed"), 150);

      // Normalize button value by replacing all whitespace (spaces, newlines) with a single space
      const rawValue = button.value;
      const value = rawValue.replace(/\s+/g, ' ').trim();

      if (value === "VERB") {
        verbInput.value = ""; // clear previous number
        verbInput.focus();
        activeInput = verbInput;
        return;
      }
      if (value === "NOUN") {
        nounInput.value = ""; // clear previous number
        nounInput.focus();
        activeInput = nounInput;
        return;
      }
      if (!activeInput) return; // no input focused

      // Clear active input
      if (value === "CLR") {
        activeInput.value = '';
        return;
      }

    if (value === "RESET") {
    // Clear VERB, NOUN, PROG
    verbInput.value = '';
    nounInput.value = '';
    const progInput = document.querySelector('input[name="prog"]');
    if (progInput) progInput.value = '';

    // Clear the three output boxes
    const outputs = document.querySelectorAll('input[name="breaking"]');
    outputs.forEach(out => out.value = '');

    // Stop any running interval for V06N61
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
        v06Active = false;
    }

    verbInput.focus();
    activeInput = verbInput;

    // Clear lights
    clearAllLights();

    return;
}

  if (value === "ENTER") {
    const verbVal = verbInput.value.trim();
    const nounVal = nounInput.value.trim();

    // ✨ VERB 37: Copy NOUN → PROG
    if (verbVal === "37") {
      const progInput = document.querySelector('input[name="prog"]');
      if (progInput) {
        progInput.value = nounVal;
      }
      nounInput.value = '';
    }

    if (verbVal === "06" && nounVal === "61") {
      const outputs = document.querySelectorAll('input[name="breaking"]');
      if (outputs.length >= 3) {
        v06Active = true;

        // Clear any previous interval
        if (intervalId) clearInterval(intervalId);

        // Set initial values
        tgo = 1200;
        tui = 600;
        crd = 45000;

        intervalId = setInterval(() => {
          // Only decrement if TUI > 100
          if (tui > 100) {
            tgo = Math.max(0, tgo - 1);
            tui = Math.max(0, tui - 1);
            crd = Math.max(0, crd - 50); // crossrange decrement
          }

          // Update the 3 boxes
          outputs[0].value = `+${tgo}`;
          outputs[1].value = `+${tui}`;
          outputs[2].value = `+${crd}`;

          // Turn on KEY REL light when TUI ≤ 100
          const keyRelBtn = Array.from(document.querySelectorAll('.logo-section .button-grid input[type="button"]'))
                                .find(btn => btn.value.replace(/\s+/g,' ').trim() === "KEY REL");
          if (keyRelBtn) {
            if (tui <= 100) keyRelBtn.classList.add("light-on");
            else keyRelBtn.classList.remove("light-on");
          }

          // Stop interval completely if you want (optional) when TGO reaches 0
          // if (tgo === 0 && tui === 0) clearInterval(intervalId);

        }, 20); // update every second

      }
    }

    // Handle lights
    const buttons = document.querySelectorAll('.logo-section .button-grid input[type="button"]');
    buttons.forEach(button => {
      const btnValue = button.value.replace(/\s+/g, ' ').trim();
      const condition = lightConditions[btnValue];

      if (condition && condition.verb === verbVal && condition.noun === nounVal) {
        button.classList.add("light-on");
      } else {
        button.classList.remove("light-on");
      }
    });

    activeInput.blur();

    if (verbVal === "06" && nounVal === "63") {
        const outputs = document.querySelectorAll('input[name="breaking"]');
        if (outputs.length >= 3) {
            // Initial base values
            let alt = 40000;      // Altitude
            let diff = 1000;      // Difference
            let deltaAlt = -300;  // Change in altitude

            // Clear any previous interval
            if (intervalId) clearInterval(intervalId);

            intervalId = setInterval(() => {
                // Slightly fluctuate values
                diff += (Math.random() - 0.5) * 10;     // ±5 fluctuation
                alt += (Math.random() - 0.5) * 20;      // ±10 fluctuation
                deltaAlt += (Math.random() - 0.5) * 5;  // ±2.5 fluctuation

                // Slowly drift values (simulate descent)
                alt -= 0.5;           // altitude slowly decreasing
                deltaAlt -= 0.1;      // change in altitude slowly decreasing

                // Update outputs
                outputs[0].value = "+" + diff.toFixed(0);
                outputs[1].value = "+" + alt.toFixed(0);
                outputs[2].value = deltaAlt >= 0 ? "+" + deltaAlt.toFixed(0) : deltaAlt.toFixed(0);
            }, 100); // update every 100ms
        }
    }

    if (verbInput.value === "57" && nounInput.value === "63") {
        // Keep dynamic updating of the 3 boxes as before
        const outputs = document.querySelectorAll('input[name="breaking"]');

        // After 3 seconds, change PROG and clear others
        setTimeout(() => {
            // Set PROG to 64
            const progInput = document.querySelector('input[name="prog"]');
            if (progInput) progInput.value = "64";

            // Clear the three output boxes
            const outputs = document.querySelectorAll('input[name="breaking"]');
            outputs.forEach(out => out.value = '');

            if (intervalId) {
                clearInterval(intervalId);
                intervalId = null;
                v06Active = false;
            }

            // Clear VERB/NOUN
            verbInput.value = '';
            nounInput.value = '';

            // Optionally, clear all lights
            clearAllLights();
        }, 5000);
    }

    if (verbVal === "06" && nounVal === "64") {
        const outputs = document.querySelectorAll('input[name="breaking"]');
        if (outputs.length >= 3) {
            // Initial values
            let box1 = 545;    // "+05 45" as integer for easier fluctuation
            let box2 = -30;
            let box3 = 300;

            // Clear any previous interval
            if (intervalId) clearInterval(intervalId);

            intervalId = setInterval(() => {
                // Slight random fluctuations
                box1 += (Math.random() - 0.5) * 2;   // ±1
                box2 += (Math.random() - 0.5) * 1;   // ±0.5
                box3 += (Math.random() - 0.5) * 2;   // ±1

                // Slowly decrease last box
                box3 -= 0.1;

                // Update the outputs
                outputs[0].value = "0" + Math.round(box1 / 100) + " " + (Math.round(box1) % 10) + "0"; // "+05 45"
                outputs[1].value = (box2 >= 0 ? "+" : "") + Math.round(box2);
                outputs[2].value = (box3 >= 0 ? "+" : "") + Math.round(box3);
            }, 100); // update every 100ms

            // After 5 seconds, update PROG
            setTimeout(() => {
                const progInput = document.querySelector('input[name="prog"]');
                if (progInput) progInput.value = "66";
            }, 5000);

          }
    }

    if (verbVal === "16" && nounVal === "68") {
        const outputs = document.querySelectorAll('input[name="breaking"]');
        if (outputs.length >= 3) {
            // Initial values
            let tbrake = 1200;    // Time until braking phase
            let vel = 1000;       // Velocity
            let dist = 30000;     // Distance to landing site

            // Clear any previous interval
            if (intervalId) clearInterval(intervalId);

            intervalId = setInterval(() => {
                // Slowly decrease time and distance
                tbrake = Math.max(0, tbrake - 0.5);   // decrement time slowly
                dist = Math.max(0, dist - 10);        // decrement distance slowly

                // Velocity fluctuates slightly
                vel += (Math.random() - 0.5) * 10;   // ±5 fluctuation

                // Update the outputs
                outputs[0].value = "+" + Math.round(tbrake);
                outputs[1].value = "+" + Math.round(vel);
                outputs[2].value = "+" + Math.round(dist);
            }, 100); // update every 100ms

            // Optional: Stop interval after landing (dist = 0)
            setTimeout(() => {
                if (intervalId) {
                    clearInterval(intervalId);
                    intervalId = null;
                }
            }, tbrake * 100); // stop roughly when tbrake reaches 0

            // Light up PROG after 5 seconds
            setTimeout(() => {
                const progBtn = Array.from(document.querySelectorAll('.logo-section .button-grid input[type="button"]'))
                                      .find(btn => btn.value.replace(/\s+/g,' ').trim() === "PROG");
                if (progBtn) progBtn.classList.add("light-on");
            }, 3000);

            // Light up RESTART after 6 seconds
            setTimeout(() => {
                const restartBtn = Array.from(document.querySelectorAll('.logo-section .button-grid input[type="button"]'))
                                        .find(btn => btn.value.replace(/\s+/g,' ').trim() === "RESTART");
                if (restartBtn) restartBtn.classList.add("light-on");
            }, 4000);
        }
    }


    if (verbVal === "05" && nounVal === "09") {

        const progInput = document.querySelector('input[name="prog"]');
        if (progInput) progInput.value = ""; // keep it blank initially if needed

        const progBtn = Array.from(document.querySelectorAll('.logo-section .button-grid input[type="button"]'))
                              .find(btn => btn.value.replace(/\s+/g,' ').trim() === "PROG");
        if (progBtn) progBtn.classList.add("light-on");

        const restartBtn = Array.from(document.querySelectorAll('.logo-section .button-grid input[type="button"]'))
                                .find(btn => btn.value.replace(/\s+/g,' ').trim() === "RESTART");
        if (restartBtn) restartBtn.classList.add("light-on");

        if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
            v06Active = false;
        }

        v05n09Count += 1;
        const outputs = document.querySelectorAll('input[name="breaking"]');
        if (outputs.length >= 3) {
            if (v05n09Count === 2) {
                outputs[0].value = "3 1201"; 
            } else {
                outputs[0].value = "3 1202"; 
            }  // First box
            outputs[1].value = "";        // Clear second box
            outputs[2].value = "";        // Clear third box
        }

        // After 5 seconds, clear the boxes and turn off lights, keeping PROG = 63
        setTimeout(() => {
            if (progInput) progInput.value = "63";
            if (progBtn) progBtn.classList.remove("light-on");
            if (restartBtn) restartBtn.classList.remove("light-on");

            // Clear VERB, NOUN, PROG
            verbInput.value = '';
            nounInput.value = '';

            // Clear the three output boxes
            const outputs = document.querySelectorAll('input[name="breaking"]');
            outputs.forEach(out => out.value = '');

        }, 5000);
    }

    return;
  }

      // Special buttons with custom behavior, no typing
      if (value === "PRO") {
          console.log("PRO button pressed");

          // Only trigger if current VERB/NOUN are 50/18
          if (verbInput.value === "50" && nounInput.value === "18") {
              setTimeout(() => {
                  verbInput.value = "99";
                  nounInput.value = "62";
              }, 2000); // 5000 ms = 5 seconds
          }

          if (verbInput.value === "99" && nounInput.value === "62") {

            verbInput.value = "";
            nounInput.value = "";

            // Light up ALT and VEL
            const altBtn = Array.from(document.querySelectorAll('.logo-section .button-grid input[type="button"]'))
                .find(btn => btn.value.replace(/\s+/g, ' ').trim() === "ALT");
            const velBtn = Array.from(document.querySelectorAll('.logo-section .button-grid input[type="button"]'))
                .find(btn => btn.value.replace(/\s+/g, ' ').trim() === "VEL");

            
            setTimeout(() => {
                  if (altBtn) altBtn.classList.add("light-on");
                  if (velBtn) velBtn.classList.add("light-on");

                  setTimeout(() => {
                    if (altBtn) altBtn.classList.remove("light-on");
                    if (velBtn) velBtn.classList.remove("light-on");
                  }, 5000);
            }, 1000);
          }

          return; // stop further processing
      }

      if (value === "KEY REL") {
          // Clear the 3 output boxes
          const outputBoxes = document.querySelectorAll('input[name="breaking"]');
          outputBoxes.forEach(box => box.value = '');

          // Stop the V06N61 interval if it exists
          if (intervalId) {
              clearInterval(intervalId);
              intervalId = null;
              v06Active = false;
          }

          // Optionally, turn off the KEY REL light
          const keyRelBtn = Array.from(document.querySelectorAll('.logo-section .button-grid input[type="button"]'))
                                .find(btn => btn.value.replace(/\s+/g,' ').trim() === "KEY REL");
          if (keyRelBtn) keyRelBtn.classList.remove("light-on");

              const verbInput = document.getElementById("verb-input");
              const nounInput = document.getElementById("noun-input");
              verbInput.value = "50";
              nounInput.value = "18";
              return;
      }

      // Default: Insert button value text at cursor in active input
      insertAtCursor(activeInput, value);
    });
  });

  // Helper function: Insert text at cursor position in input/textarea
  function insertAtCursor(input, text) {
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const currentValue = input.value;

    input.value = currentValue.substring(0, start) + text + currentValue.substring(end);
    input.selectionStart = input.selectionEnd = start + text.length;
    input.focus();
  }

  // Helper to clear all lights on logo buttons
  function clearAllLights() {
    const buttons = document.querySelectorAll('.logo-section .button-grid input[type="button"]');
    buttons.forEach(button => button.classList.remove("light-on"));
  }
});
