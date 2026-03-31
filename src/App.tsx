/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Play, 
  RotateCcw, 
  Settings2, 
  BarChart3, 
  Info, 
  Zap, 
  Activity,
  ChevronRight,
  Pause
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types & Constants ---

type AlgorithmType = 'Quick Sort' | 'Merge Sort' | 'Heap Sort' | 'Shell Sort' | 'Bubble Sort' | 'Insertion Sort';

interface AlgorithmInfo {
  timeComplexity: string;
  spaceComplexity: string;
  description: string;
  simpleExplanation: string;
  pythonCode: string;
}

const ALGO_INFO: Record<AlgorithmType, AlgorithmInfo> = {
  'Quick Sort': {
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(log n)',
    description: 'Uses Hoare Partitioning. Picks a pivot and partitions the array into two halves.',
    simpleExplanation: 'Pick a "pivot" number. Put smaller numbers on the left and bigger ones on the right. Repeat for each side!',
    pythonCode: `def quick_sort(arr, low, high):
    if low < high:
        p = partition(arr, low, high)
        quick_sort(arr, low, p)
        quick_sort(arr, p + 1, high)

def partition(arr, low, high):
    pivot = arr[(low + high) // 2]
    i, j = low - 1, high + 1
    while True:
        i += 1
        while arr[i] < pivot: i += 1
        j -= 1
        while arr[j] > pivot: j -= 1
        if i >= j: return j
        arr[i], arr[j] = arr[j], arr[i]`
  },
  'Merge Sort': {
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    description: 'Divide and conquer algorithm. Splits array in half, sorts them, and merges back.',
    simpleExplanation: 'Keep splitting the list in half until you have single numbers. Then, zip them back together in the right order!',
    pythonCode: `def merge_sort(arr):
    if len(arr) > 1:
        mid = len(arr) // 2
        L, R = arr[:mid], arr[mid:]
        merge_sort(L); merge_sort(R)
        i = j = k = 0
        while i < len(L) and j < len(R):
            if L[i] < R[j]:
                arr[k] = L[i]; i += 1
            else:
                arr[k] = R[j]; j += 1
            k += 1
        while i < len(L):
            arr[k] = L[i]; i += 1; k += 1
        while j < len(R):
            arr[k] = R[j]; j += 1; k += 1`
  },
  'Heap Sort': {
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1)',
    description: 'Builds a Max-Heap and repeatedly extracts the maximum element.',
    simpleExplanation: 'Organize numbers into a "priority tree" (Heap). Take the biggest one from the top, put it at the end, and fix the tree.',
    pythonCode: `def heap_sort(arr):
    n = len(arr)
    for i in range(n // 2 - 1, -1, -1):
        heapify(arr, n, i)
    for i in range(n - 1, 0, -1):
        arr[i], arr[0] = arr[0], arr[i]
        heapify(arr, i, 0)

def heapify(arr, n, i):
    largest = i
    l, r = 2*i + 1, 2*i + 2
    if l < n and arr[l] > arr[largest]: largest = l
    if r < n and arr[r] > arr[largest]: largest = r
    if largest != i:
        arr[i], arr[largest] = arr[largest], arr[i]
        heapify(arr, n, largest)`
  },
  'Shell Sort': {
    timeComplexity: 'O(n log n) - O(n²)',
    spaceComplexity: 'O(1)',
    description: 'Generalized insertion sort. Allows exchange of items that are far apart.',
    simpleExplanation: 'Like Insertion Sort, but it starts by comparing numbers that are far apart and slowly narrows the gap.',
    pythonCode: `def shell_sort(arr):
    n = len(arr)
    gap = n // 2
    while gap > 0:
        for i in range(gap, n):
            temp = arr[i]
            j = i
            while j >= gap and arr[j-gap] > temp:
                arr[j] = arr[j-gap]
                j -= gap
            arr[j] = temp
        gap //= 2`
  },
  'Bubble Sort': {
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    description: 'Repeatedly steps through the list, compares adjacent elements and swaps them.',
    simpleExplanation: 'Compare pairs of neighbors. If they are in the wrong order, swap them. The biggest numbers "bubble" to the top!',
    pythonCode: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        swapped = False
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j+1] = arr[j+1], arr[j]
                swapped = True
        if not swapped: break`
  },
  'Insertion Sort': {
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    description: 'Builds the final sorted array one item at a time by inserting elements into place.',
    simpleExplanation: 'Take one number at a time and slide it into its correct spot among the numbers you have already sorted.',
    pythonCode: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and key < arr[j]:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key`
  }
};

const COLORS = {
  bg: '#030305',
  card: '#0a0a0f',
  accent: '#00E5FF', // Cyan
  action: '#FF0055', // Crimson
  bar: '#3f3f5f',    // Lighter bar color
  barSorted: '#00FF95',
  text: '#e0e0e0',
  textMuted: '#808090'
};

// --- Helper Components ---

const MetricCard = ({ icon: Icon, label, value, color }: { icon: any, label: string, value: number | string, color: string }) => (
  <div className="bg-[#0a0a0f] border border-white/5 p-4 rounded-xl flex items-center gap-4">
    <div className="p-2 rounded-lg" style={{ backgroundColor: `${color}20` }}>
      <Icon size={20} style={{ color }} />
    </div>
    <div>
      <p className="text-[10px] uppercase tracking-wider text-[#808090] font-semibold">{label}</p>
      <p className="text-xl font-mono font-bold" style={{ color }}>{value}</p>
    </div>
  </div>
);

interface ArrayItem {
  id: number;
  value: number;
}

// --- Main App Component ---

export default function App() {
  // State
  const [array, setArray] = useState<ArrayItem[]>([]);
  const [arraySize, setArraySize] = useState(50);
  const [latency, setLatency] = useState(50);
  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmType>('Quick Sort');
  const [isSorting, setIsSorting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  // Metrics
  const [comparisons, setComparisons] = useState(0);
  const [accesses, setAccesses] = useState(0);
  
  // Visualization State
  const [comparingIdx, setComparingIdx] = useState<number[]>([]);
  const [swappingIdx, setSwappingIdx] = useState<number[]>([]);
  const [sortedIdx, setSortedIdx] = useState<number[]>([]);

  // Refs for animation control
  const isSortingRef = useRef(false);
  const isPausedRef = useRef(false);
  const latencyRef = useRef(latency);
  const arrayRef = useRef<ArrayItem[]>([]);

  // Initialize Array
  const generateArray = useCallback((size: number = arraySize) => {
    const newArray = Array.from({ length: size }, (_, i) => ({
      id: i,
      value: Math.floor(Math.random() * 90) + 10
    }));
    setArray(newArray);
    arrayRef.current = [...newArray];
    setComparisons(0);
    setAccesses(0);
    setComparingIdx([]);
    setSwappingIdx([]);
    setSortedIdx([]);
    setIsSorting(false);
    isSortingRef.current = false;
  }, [arraySize]);

  useEffect(() => {
    generateArray();
  }, [generateArray]);

  useEffect(() => {
    latencyRef.current = latency;
  }, [latency]);

  // --- Animation Helpers ---

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const waitIfPaused = async () => {
    while (isPausedRef.current && isSortingRef.current) {
      await sleep(100);
    }
  };

  const updateArrayState = (newArr: ArrayItem[]) => {
    setArray([...newArr]);
    arrayRef.current = [...newArr];
  };

  // --- Sorting Algorithms ---

  const bubbleSort = async () => {
    let arr = [...arrayRef.current];
    let n = arr.length;
    for (let i = 0; i < n; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        if (!isSortingRef.current) return;
        await waitIfPaused();

        setComparingIdx([j, j + 1]);
        setComparisons(prev => prev + 1);
        setAccesses(prev => prev + 2);

        if (arr[j].value > arr[j + 1].value) {
          setSwappingIdx([j, j + 1]);
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          updateArrayState(arr);
          setAccesses(prev => prev + 2);
          swapped = true;
          await sleep(latencyRef.current);
        }
        await sleep(latencyRef.current);
        setSwappingIdx([]);
      }
      setSortedIdx(prev => [...prev, n - i - 1]);
      if (!swapped) {
        for (let k = 0; k < n - i - 1; k++) setSortedIdx(prev => [...prev, k]);
        break;
      }
    }
  };

  const insertionSort = async () => {
    let arr = [...arrayRef.current];
    let n = arr.length;
    for (let i = 1; i < n; i++) {
      let key = arr[i];
      let j = i - 1;
      setAccesses(prev => prev + 1);

      while (j >= 0 && arr[j].value > key.value) {
        if (!isSortingRef.current) return;
        await waitIfPaused();

        setComparingIdx([j, j + 1]);
        setComparisons(prev => prev + 1);
        setAccesses(prev => prev + 1);

        setSwappingIdx([j, j + 1]);
        arr[j + 1] = arr[j];
        updateArrayState(arr);
        setAccesses(prev => prev + 1);
        
        j = j - 1;
        await sleep(latencyRef.current);
        setSwappingIdx([]);
      }
      arr[j + 1] = key;
      updateArrayState(arr);
      setAccesses(prev => prev + 1);
      setSortedIdx(prev => Array.from({ length: i + 1 }, (_, k) => k));
      await sleep(latencyRef.current);
    }
  };

  const shellSort = async () => {
    let arr = [...arrayRef.current];
    let n = arr.length;
    for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
      for (let i = gap; i < n; i++) {
        let temp = arr[i];
        let j;
        setAccesses(prev => prev + 1);
        for (j = i; j >= gap && arr[j - gap].value > temp.value; j -= gap) {
          if (!isSortingRef.current) return;
          await waitIfPaused();

          setComparingIdx([j, j - gap]);
          setComparisons(prev => prev + 1);
          setAccesses(prev => prev + 1);

          setSwappingIdx([j, j - gap]);
          arr[j] = arr[j - gap];
          updateArrayState(arr);
          setAccesses(prev => prev + 1);
          
          await sleep(latencyRef.current);
          setSwappingIdx([]);
        }
        arr[j] = temp;
        updateArrayState(arr);
        setAccesses(prev => prev + 1);
      }
    }
    setSortedIdx(Array.from({ length: n }, (_, k) => k));
  };

  const heapSort = async () => {
    let arr = [...arrayRef.current];
    let n = arr.length;

    const heapify = async (n: number, i: number) => {
      let largest = i;
      let l = 2 * i + 1;
      let r = 2 * i + 2;

      if (l < n) {
        setComparingIdx([l, largest]);
        setComparisons(prev => prev + 1);
        setAccesses(prev => prev + 2);
        if (arr[l].value > arr[largest].value) largest = l;
        await sleep(latencyRef.current);
      }

      if (r < n) {
        setComparingIdx([r, largest]);
        setComparisons(prev => prev + 1);
        setAccesses(prev => prev + 2);
        if (arr[r].value > arr[largest].value) largest = r;
        await sleep(latencyRef.current);
      }

      if (largest !== i) {
        setSwappingIdx([i, largest]);
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        updateArrayState(arr);
        setAccesses(prev => prev + 2);
        await sleep(latencyRef.current);
        setSwappingIdx([]);
        await heapify(n, largest);
      }
    };

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      if (!isSortingRef.current) return;
      await waitIfPaused();
      await heapify(n, i);
    }

    for (let i = n - 1; i > 0; i--) {
      if (!isSortingRef.current) return;
      await waitIfPaused();
      setSwappingIdx([0, i]);
      [arr[0], arr[i]] = [arr[i], arr[0]];
      updateArrayState(arr);
      setAccesses(prev => prev + 2);
      setSortedIdx(prev => [...prev, i]);
      await sleep(latencyRef.current);
      setSwappingIdx([]);
      await heapify(i, 0);
    }
    setSortedIdx(prev => [...prev, 0]);
  };

  const quickSort = async () => {
    let arr = [...arrayRef.current];
    
    const partition = async (low: number, high: number) => {
      let pivot = arr[Math.floor((low + high) / 2)].value;
      setAccesses(prev => prev + 1);
      let i = low - 1;
      let j = high + 1;

      while (true) {
        do { i++; setAccesses(prev => prev + 1); setComparingIdx([i]); await sleep(latencyRef.current / 2); } while (arr[i].value < pivot);
        do { j--; setAccesses(prev => prev + 1); setComparingIdx([j]); await sleep(latencyRef.current / 2); } while (arr[j].value > pivot);

        if (i >= j) return j;

        if (!isSortingRef.current) return j;
        await waitIfPaused();

        setSwappingIdx([i, j]);
        [arr[i], arr[j]] = [arr[j], arr[i]];
        updateArrayState(arr);
        setAccesses(prev => prev + 2);
        await sleep(latencyRef.current);
        setSwappingIdx([]);
      }
    };

    const sort = async (low: number, high: number) => {
      if (low < high) {
        let p = await partition(low, high);
        await sort(low, p);
        await sort(p + 1, high);
      }
    };

    await sort(0, arr.length - 1);
    setSortedIdx(Array.from({ length: arr.length }, (_, k) => k));
  };

  const mergeSort = async () => {
    let arr = [...arrayRef.current];

    const merge = async (l: number, m: number, r: number) => {
      let n1 = m - l + 1;
      let n2 = r - m;
      let L = arr.slice(l, m + 1);
      let R = arr.slice(m + 1, r + 1);
      setAccesses(prev => prev + (r - l + 1));

      let i = 0, j = 0, k = l;
      while (i < n1 && j < n2) {
        if (!isSortingRef.current) return;
        await waitIfPaused();

        setComparingIdx([l + i, m + 1 + j]);
        setComparisons(prev => prev + 1);
        setAccesses(prev => prev + 2);

        if (L[i].value <= R[j].value) {
          arr[k] = L[i];
          i++;
        } else {
          arr[k] = R[j];
          j++;
        }
        updateArrayState(arr);
        setAccesses(prev => prev + 1);
        setSwappingIdx([k]);
        await sleep(latencyRef.current);
        setSwappingIdx([]);
        k++;
      }

      while (i < n1) {
        arr[k] = L[i];
        updateArrayState(arr);
        setAccesses(prev => prev + 1);
        setSwappingIdx([k]);
        await sleep(latencyRef.current);
        setSwappingIdx([]);
        i++; k++;
      }
      while (j < n2) {
        arr[k] = R[j];
        updateArrayState(arr);
        setAccesses(prev => prev + 1);
        setSwappingIdx([k]);
        await sleep(latencyRef.current);
        setSwappingIdx([]);
        j++; k++;
      }
    };

    const sort = async (l: number, r: number) => {
      if (l >= r) return;
      let m = l + Math.floor((r - l) / 2);
      await sort(l, m);
      await sort(m + 1, r);
      await merge(l, m, r);
    };

    await sort(0, arr.length - 1);
    setSortedIdx(Array.from({ length: arr.length }, (_, k) => k));
  };

  // --- Controls ---

  const handleStart = async () => {
    if (isSorting) return;
    setIsSorting(true);
    isSortingRef.current = true;
    setIsPaused(false);
    isPausedRef.current = false;
    setSortedIdx([]);

    switch (selectedAlgo) {
      case 'Bubble Sort': await bubbleSort(); break;
      case 'Insertion Sort': await insertionSort(); break;
      case 'Shell Sort': await shellSort(); break;
      case 'Heap Sort': await heapSort(); break;
      case 'Quick Sort': await quickSort(); break;
      case 'Merge Sort': await mergeSort(); break;
    }

    setIsSorting(false);
    isSortingRef.current = false;
    setComparingIdx([]);
    setSwappingIdx([]);
  };

  const handleReset = () => {
    isSortingRef.current = false;
    generateArray();
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
    isPausedRef.current = !isPaused;
  };

  return (
    <div className="min-h-screen bg-[#030305] text-[#e0e0e0] font-sans selection:bg-[#00E5FF30]">
      {/* Header */}
      <header className="border-b border-white/5 bg-[#030305]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#00E5FF] to-[#FF0055] rounded-xl flex items-center justify-center shadow-lg shadow-[#00E5FF20]">
              <Zap className="text-white fill-white" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter uppercase italic">
                Neural_Sort<span className="text-[#FF0055]">.</span>
              </h1>
              <p className="text-[10px] text-[#808090] font-mono tracking-widest uppercase">The Kinetic Lab</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex bg-[#0a0a0f] p-1 rounded-xl border border-white/5">
              {(Object.keys(ALGO_INFO) as AlgorithmType[]).map((algo) => (
                <button
                  key={algo}
                  onClick={() => !isSorting && setSelectedAlgo(algo)}
                  disabled={isSorting}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                    selectedAlgo === algo 
                      ? 'bg-white/10 text-[#00E5FF] shadow-inner' 
                      : 'text-[#808090] hover:text-white hover:bg-white/5 disabled:opacity-50'
                  }`}
                >
                  {algo}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto p-6 grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-6">
        {/* Visualization Area */}
        <div className="space-y-6">
          {/* Canvas */}
          <div className="bg-[#0a0a0f] rounded-2xl border border-white/5 p-8 h-[500px] flex items-end justify-center gap-[2px] relative overflow-hidden">
            {/* Grid Background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
              style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} 
            />
            
            {array.map((item, idx) => {
              const isComparing = comparingIdx.includes(idx);
              const isSwapping = swappingIdx.includes(idx);
              const isSorted = sortedIdx.includes(idx);
              
              let barColor = COLORS.bar;
              if (isSwapping) barColor = COLORS.action;
              else if (isComparing) barColor = COLORS.accent;
              else if (isSorted) barColor = COLORS.barSorted;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ height: '0%' }}
                  animate={{ height: `${item.value}%` }}
                  whileHover={{ scaleY: 1.05, filter: 'brightness(1.2)' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="flex-1 rounded-t-sm relative group min-w-[2px] border border-white/20"
                  style={{ 
                    backgroundColor: barColor,
                    boxShadow: isSwapping || isComparing ? `0 0 20px ${barColor}40` : 'none',
                    zIndex: isSwapping || isComparing ? 20 : 10
                  }}
                >
                  {/* Tooltip on hover */}
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    {item.value}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Controls Bar */}
          <div className="bg-[#0a0a0f] rounded-2xl border border-white/5 p-6 flex flex-wrap items-center justify-between gap-8">
            <div className="flex items-center gap-6">
              <button
                onClick={isSorting ? togglePause : handleStart}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isSorting 
                    ? 'bg-[#FF0055] hover:scale-105 shadow-lg shadow-[#FF005530]' 
                    : 'bg-[#00E5FF] hover:scale-105 shadow-lg shadow-[#00E5FF30]'
                }`}
              >
                {isSorting ? (
                  isPaused ? <Play className="text-white fill-white ml-1" /> : <Pause className="text-white fill-white" />
                ) : (
                  <Play className="text-white fill-white ml-1" />
                )}
              </button>
              
              <button
                onClick={handleReset}
                className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors"
              >
                <RotateCcw size={20} className="text-[#808090]" />
              </button>
            </div>

            <div className="flex-1 max-w-md space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-[#808090]">
                  <Settings2 size={14} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">True Latency</span>
                </div>
                <span className="text-xs font-mono text-[#00E5FF]">{latency}ms</span>
              </div>
              <input
                type="range"
                min="1"
                max="500"
                value={latency}
                onChange={(e) => setLatency(Number(e.target.value))}
                className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-[#00E5FF]"
              />
            </div>

            <div className="flex-1 max-w-md space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-[#808090]">
                  <BarChart3 size={14} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Array Density</span>
                </div>
                <span className="text-xs font-mono text-[#FF0055]">{arraySize} units</span>
              </div>
              <input
                type="range"
                min="10"
                max="200"
                step="10"
                value={arraySize}
                disabled={isSorting}
                onChange={(e) => setArraySize(Number(e.target.value))}
                className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-[#FF0055] disabled:opacity-30"
              />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Performance Dashboard */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <Activity size={16} className="text-[#00E5FF]" />
              <h2 className="text-xs font-black uppercase tracking-[0.2em]">Performance Metrics</h2>
            </div>
            <MetricCard 
              icon={ChevronRight} 
              label="Comparisons" 
              value={comparisons.toLocaleString()} 
              color="#00E5FF" 
            />
            <MetricCard 
              icon={Zap} 
              label="Array Accesses" 
              value={accesses.toLocaleString()} 
              color="#FF0055" 
            />
          </div>

          {/* Theoretical Sidebar */}
          <div className="bg-[#0a0a0f] border border-white/5 rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-2">
              <Info size={16} className="text-[#00E5FF]" />
              <h2 className="text-xs font-black uppercase tracking-[0.2em]">Theoretical Sidebar</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-[10px] text-[#808090] uppercase font-bold mb-1">Algorithm</p>
                <p className="text-lg font-bold text-white">{selectedAlgo}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                  <p className="text-[9px] text-[#808090] uppercase font-bold mb-1">Time Complexity</p>
                  <p className="text-sm font-mono font-bold text-[#00E5FF]">{ALGO_INFO[selectedAlgo].timeComplexity}</p>
                </div>
                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                  <p className="text-[9px] text-[#808090] uppercase font-bold mb-1">Space Complexity</p>
                  <p className="text-sm font-mono font-bold text-[#FF0055]">{ALGO_INFO[selectedAlgo].spaceComplexity}</p>
                </div>
              </div>

              <div>
                <p className="text-[10px] text-[#808090] uppercase font-bold mb-2">Mechanism</p>
                <p className="text-xs leading-relaxed text-[#a0a0b0] mb-4">
                  {ALGO_INFO[selectedAlgo].description}
                </p>
                <div className="bg-[#00E5FF10] border border-[#00E5FF20] p-3 rounded-xl">
                  <p className="text-[9px] text-[#00E5FF] uppercase font-bold mb-1">Simple Explanation</p>
                  <p className="text-[11px] leading-relaxed text-[#00E5FFCC]">
                    {ALGO_INFO[selectedAlgo].simpleExplanation}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] text-[#808090] uppercase font-bold">Python Implementation</p>
                <div className="bg-[#030305] border border-white/5 rounded-xl p-4 overflow-x-auto custom-scrollbar">
                  <pre className="text-[10px] font-mono text-[#a0a0b0] leading-relaxed">
                    <code>{ALGO_INFO[selectedAlgo].pythonCode}</code>
                  </pre>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/5">
              <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#00E5FF]" />
                  <span className="text-[#00E5FF]">Comparing</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#FF0055]" />
                  <span className="text-[#FF0055]">Swapping</span>
                </div>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className="bg-[#0a0a0f] border border-white/5 rounded-xl p-4 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#808090]">Engine Status</span>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isSorting ? 'bg-[#00FF95] animate-pulse' : 'bg-[#808090]'}`} />
              <span className={`text-[10px] font-bold uppercase tracking-widest ${isSorting ? 'text-[#00FF95]' : 'text-[#808090]'}`}>
                {isSorting ? (isPaused ? 'Paused' : 'Active') : 'Standby'}
              </span>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
