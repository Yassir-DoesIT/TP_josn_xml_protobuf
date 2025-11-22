const fs = require('fs');
const convert = require('xml-js');
const protobuf = require('protobufjs');



const root = protobuf.loadSync('employee.proto');
const Employee = root.lookupType('Employees');


const employees = [];

employees.push({
  id: 1,
  name: 'Ali',
  salary: 9000
});

employees.push({
  id: 2,
  name: 'Kamal',
  salary: 22000
});

employees.push({
  id: 3,
  name: 'Amal',
  salary: 23000
});

let jsonObject = {employee: employees};
console.time('JSON encode');
let jsonData = JSON.stringify(jsonObject);
console.timeEnd('JSON encode');

console.time('JSON decode');
let jsonParsed = JSON.parse(jsonData);
console.timeEnd('JSON decode');

const options = {compact: true, ignoreComment: true, spaces: 0};

console.time('XML encode');
let xmlData = "<root>\n" + convert.json2xml(jsonData, options) + "\n</root>";
console.timeEnd('XML encode');

console.time('XML decode');
let xmlParsed = convert.xml2json(xmlData, {compact: true, spaces: 0});
let xmlObject = JSON.parse(xmlParsed);
console.timeEnd('XML decode');


let errMsg = Employee.verify(jsonObject);
if (errMsg) {
  throw Error(errMsg);
}


console.time('Protobuf encode');
let message = Employee.create(jsonObject);
let buffer = Employee.encode(message).finish();
console.timeEnd('Protobuf encode');

console.time('Protobuf decode');
let decodedMessage = Employee.decode(buffer);
// Optionnel : conversion vers objet JS "classique"
let protoDecoded = Employee.toObject(decodedMessage);
console.timeEnd('Protobuf decode');

fs.writeFileSync('data.xml', xmlData);
fs.writeFileSync('data.json', jsonData);
fs.writeFileSync('data.proto', buffer);

const jsonFileSize = fs.statSync('data.json').size;
const xmlFileSize = fs.statSync('data.xml').size;
const protoFileSize = fs.statSync('data.proto').size;

console.log(`JSON file size: ${jsonFileSize} bytes`);
console.log(`XML file size: ${xmlFileSize} bytes`);
console.log(`Protobuf file size: ${protoFileSize} bytes`);

console.log("decodedMessage:", decodedMessage);
console.log("protoDecoded:", protoDecoded);