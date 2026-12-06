import { useEffect, useRef, useState } from "react";

function makeRandomArray() {
  return Array.from({ length: 14 }, () => Math.floor(15 + Math.random() * 80));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function useDsaSort() {
  const [arr, setArr] = useState(makeRandomArray);
  const [algo, setAlgo] = useState("bubble");
  const [activeIdx, setActiveIdx] = useState([]);
  const [sortedIdx, setSortedIdx] = useState([]);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(120);
  const stopRef = useRef(false);

  const shuffle = () => {
    stopRef.current = true;
    setRunning(false);
    setActiveIdx([]);
    setSortedIdx([]);
    setArr(makeRandomArray());
  };

  const runSort = async () => {
    if (running) return;
    stopRef.current = false;
    setRunning(true);
    setSortedIdx([]);
    const a = [...arr];
    const n = a.length;

    if (algo === "bubble") {
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n - i - 1; j++) {
          if (stopRef.current) return;
          setActiveIdx([j, j + 1]);
          if (a[j] > a[j + 1]) {
            [a[j], a[j + 1]] = [a[j + 1], a[j]];
            setArr([...a]);
          }
          await sleep(speed);
        }
        setSortedIdx((p) => [...p, n - i - 1]);
      }
    } else if (algo === "selection") {
      for (let i = 0; i < n; i++) {
        let minI = i;
        for (let j = i + 1; j < n; j++) {
          if (stopRef.current) return;
          setActiveIdx([minI, j]);
          if (a[j] < a[minI]) minI = j;
          await sleep(speed);
        }
        [a[i], a[minI]] = [a[minI], a[i]];
        setArr([...a]);
        setSortedIdx((p) => [...p, i]);
      }
    } else {
      for (let i = 1; i < n; i++) {
        const key = a[i];
        let j = i - 1;
        while (j >= 0 && a[j] > key) {
          if (stopRef.current) return;
          setActiveIdx([j, j + 1]);
          a[j + 1] = a[j];
          setArr([...a]);
          j--;
          await sleep(speed);
        }
        a[j + 1] = key;
        setArr([...a]);
      }
      setSortedIdx(a.map((_, idx) => idx));
    }
    setActiveIdx([]);
    setRunning(false);
  };

  useEffect(() => () => { stopRef.current = true; }, []);

  return { arr, algo, setAlgo, activeIdx, sortedIdx, running, speed, setSpeed, shuffle, runSort };
}
