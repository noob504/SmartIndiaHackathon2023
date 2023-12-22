import React, { useState, useEffect } from "react";

const DumperComponent = () => {
  const [dumperData, setDumperData] = useState([
    { DumperID: 1, DumperLoad: 0 },
    { DumperID: 2, DumperLoad: 0 },
    { DumperID: 3, DumperLoad: 0 },
  ]);

  const updateDumperLoad = () => {
    setDumperData((prevData) => {
      return prevData.map((item) => ({
        DumperID: item.DumperID,
        DumperLoad: getRandomIncrement(),
      }));
    });
  };

  const getRandomIncrement = () => {
    // Generate a random increment value between 0 and 1 with one decimal place
    return parseFloat((Math.random() * 1).toFixed(1));
  };

  useEffect(() => {
    const intervalId = setInterval(updateDumperLoad, 1000);

    return () => clearInterval(intervalId);
  }, []);

  // faltu ui ka faltu code

  return (
    <div>
      {dumperData.map((item) => (
        <div key={item.DumperID}>
          DumperID: {item.DumperID}, DumperLoad: {item.DumperLoad}
        </div>
      ))}
    </div>
  );
};

export default DumperComponent;
