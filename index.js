function pickPropArray(arr, prop) {
  return arr
    .filter((item) => item !== null && typeof item === 'object' && Object.prototype.hasOwnProperty.call(item, prop))
    .map((item) => item[prop]);
}

const students = [
  { name: 'Павел', age: 20 },
  { name: 'Иван', age: 20 },
  { name: 'Эдем', age: 20 },
  { name: 'Денис', age: 20 },
  { name: 'Виктория', age: 20 },
  { age: 40 },
];

const result = pickPropArray(students, 'name');
console.log(result);
// ['Павел', 'Иван', 'Эдем', 'Денис', 'Виктория']


//Задание 2
function createCounter() {
    let count = 0;

    return function () {
        count += 1;
        console.log(count);
    };
}

const counter1 = createCounter();
counter1(); //1
counter1(); //2

const counter2 = createCounter();
counter2(); //1
counter2(); //2

//Задание 3
function spinWords(str) {
    return str
        .split(' ')
        .map((word) => {
            if (word.length >= 5) {
                return word.split('').reverse().join('');
            }
            return word;
        })
        .join(' ');
}

console.log(spinWords('Привет от Legacy')); 
console.log(spinWords('This is a test'));

// Задание 4
function twoSum(nums, target) {
    const map = new Map();

    for (let i = 0; i < nums.length; i++){
        const diff = target - nums[i];

        if (map.has(diff)) {
            return [map.get(diff), i ];
        }
        map.set(nums[i], i);
    }

    return[]
}

console.log(twoSum([2, 7, 11, 15], 9)); 
console.log(twoSum([3, 2, 4], 6));

//Задание 5
function findCommonPrefix(strList) {
    if (!Array.isArray(strList) || strList.length === 0) {
        return '';
    }

    const baseWord = strList[0];
    let longestMatch = '';

    for (let i = 0; i < baseWord.length; i++) {
        for (let j = i + 2; j <= baseWord.length; j++) {
            const chunk = baseWord.slice(i, j);
            const isInAll = strList.every((item) => item.includes(chunk));

            if (isInAll && chunk.length > longestMatch.length) {
                longestMatch = chunk;
            }
        }
    }

    return longestMatch;
}

console.log(findCommonPrefix(['цветок', 'поток', 'хлопок']));
console.log(findCommonPrefix(['собака', 'гоночная машина', 'машина']));