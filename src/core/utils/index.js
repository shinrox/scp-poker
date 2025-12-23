export function getRandoms({ count, min = 0, max = count }) {
  if (count > max - min + 1) {
    return [];
  }

  const uniqueNumbers = new Set();
  while (uniqueNumbers.size < count) {
    const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
    uniqueNumbers.add(randomNumber);
  }
  return [...uniqueNumbers];
}

export function getRandom({ min = 0, max }) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
