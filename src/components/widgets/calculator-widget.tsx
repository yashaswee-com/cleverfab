import React, { useState } from "react";
import { WidgetProps } from "@/types/clever-fab";

// Move calculate function to outer scope
const calculate = (
  firstValue: number,
  secondValue: number,
  operation: string
): number => {
  switch (operation) {
    case "+": {
      return firstValue + secondValue;
    }
    case "-": {
      return firstValue - secondValue;
    }
    case "×": {
      return firstValue * secondValue;
    }
    case "÷": {
      return firstValue / secondValue;
    }
    default: {
      return secondValue;
    }
  }
};

export const CalculatorWidget: React.FC<WidgetProps> = () => {
  const [display, setDisplay] = useState<string>("0");
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState<boolean>(false);

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === "0" ? digit : display + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  };

  const clear = () => {
    setDisplay("0");
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  };

  const performOperation = (nextOperation: string) => {
    const inputValue = Number.parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operation) {
      const currentValue = previousValue || 0;
      const newValue = calculate(currentValue, inputValue, operation);

      setDisplay(String(newValue));
      setPreviousValue(newValue);
    }

    setWaitingForOperand(true);
    setOperation(nextOperation);
  };

  const handleEquals = () => {
    if (!previousValue || !operation) return;

    const inputValue = Number.parseFloat(display);
    const newValue = calculate(previousValue, inputValue, operation);

    setDisplay(String(newValue));
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(true);
  };

  return (
    <div className="widget-container p-4 bg-gray-50 rounded-lg">
      <div className="text-center mb-3">
        <h3 className="text-lg font-semibold text-gray-800">🧮 Calculator</h3>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-3 mb-3">
        <div className="text-right text-2xl font-mono text-gray-800 min-h-[2rem]">
          {display}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {/* First row */}
        <button
          onClick={clear}
          className="col-span-2 px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
        >
          AC
        </button>
        <button
          onClick={() => performOperation("÷")}
          className="px-3 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition-colors"
        >
          ÷
        </button>
        <button
          onClick={() => performOperation("×")}
          className="px-3 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition-colors"
        >
          ×
        </button>

        {/* Number rows */}
        {[7, 8, 9].map(num => (
          <button
            key={num}
            onClick={() => inputDigit(String(num))}
            className="px-3 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
          >
            {num}
          </button>
        ))}
        <button
          onClick={() => performOperation("-")}
          className="px-3 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition-colors"
        >
          -
        </button>

        {[4, 5, 6].map(num => (
          <button
            key={num}
            onClick={() => inputDigit(String(num))}
            className="px-3 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
          >
            {num}
          </button>
        ))}
        <button
          onClick={() => performOperation("+")}
          className="px-3 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition-colors"
        >
          +
        </button>

        {[1, 2, 3].map(num => (
          <button
            key={num}
            onClick={() => inputDigit(String(num))}
            className="px-3 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
          >
            {num}
          </button>
        ))}
        <button
          onClick={handleEquals}
          className="row-span-2 px-3 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
        >
          =
        </button>

        {/* Last row */}
        <button
          onClick={() => inputDigit("0")}
          className="col-span-2 px-3 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
        >
          0
        </button>
        <button
          onClick={inputDecimal}
          className="px-3 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
        >
          .
        </button>
      </div>
    </div>
  );
};
