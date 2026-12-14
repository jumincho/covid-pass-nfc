declare module 'virtual:vector-counts' {
  /** Number of cases in each file of spec/vectors, keyed by file name without `.json`. */
  const counts: Record<string, number>;
  export default counts;
}
