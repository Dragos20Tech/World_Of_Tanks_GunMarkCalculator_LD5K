// Where a tool puts a picture that is only for a look: the folder preview, which git ignores. No tool takes a path from the command line, so none can write anywhere else.
const fs = require('fs'), path = require('path'), DIR = path.join(__dirname, '..', 'preview');
module.exports = (name) => { fs.mkdirSync(DIR, { recursive: true }); return path.join(DIR, name); };
