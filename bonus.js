/**
 * @param {number[]} arr
 * @param {number} k
 * @return {number}
 */
var findKthPositive = function (arr, k) {
  let left = 0;
  let right = arr.length;

  // Find the first index with at least k missing positive numbers before it.
  while (left < right) {
    const middle = left + Math.floor((right - left) / 2);
    const missing = arr[middle] - (middle + 1);
    if (missing < k) {
      left = middle + 1;
    } else {
      right = middle;
    }
  }

  // The first left array values account for left non-missing positives.
  return left + k;
};

if (typeof module !== 'undefined') module.exports = findKthPositive;
