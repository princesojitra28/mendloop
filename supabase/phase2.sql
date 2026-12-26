insert into challenge_files (challenge_id, path, content, is_locked)
select c.id, f.path, f.content, f.locked from challenges c, (values
('README.md', $f$# The Night Shift Library
Six small modules, six reported issues. Fix the unlocked files.
Keep function names the same. Use scratch/ to experiment.
$f$, true),
('check.js', $f$const assert = require("assert");
const { sortCallNumbers } = require("./sortBooks");
const { nextInLine } = require("./waitingList");
const { addFines } = require("./fines");

assert.deepStrictEqual(sortCallNumbers([100, 25, 3]), [3, 25, 100]);
const queue = ["Asha", "Ben"];
assert.strictEqual(nextInLine(queue), "Asha");
assert.strictEqual(queue.length, 2);
assert.strictEqual(addFines("20", "10"), 30);
$f$, true),
('sortBooks.js', $f$// Return call numbers from smallest to largest.
function sortCallNumbers(numbers) {
  return [...numbers].sort();
}
module.exports = { sortCallNumbers };
$f$, false),
('waitingList.js', $f$// Show who is next. Looking must not change the list.
function nextInLine(queue) {
  return queue.shift();
}
module.exports = { nextInLine };
$f$, false),
('fines.js', $f$// Fines arrive from a form as text. Return the total as a number.
function addFines(oldFine, newFine) {
  return oldFine + newFine;
}
module.exports = { addFines };
$f$, false),
('shelves.js', $f$// Shelves are numbered from 1.
function findShelf(shelves, name) {
  const index = shelves.indexOf(name);
  if (index) {
    return "Shelf " + (index + 1);
  }
  return "Not found";
}
module.exports = { findShelf };
$f$, false),
('reminders.js', $f$// Make one reminder function for each member.
function makeReminders(names) {
  var reminders = [];
  for (var i = 0; i < names.length; i++) {
    var name = names[i];
    reminders.push(() => name + ", your book is due");
  }
  return reminders;
}
module.exports = { makeReminders };
$f$, false),
('members.js', $f$// fetchMember returns a promise for a member record.
async function memberName(fetchMember, id) {
  const member = fetchMember(id);
  return member.name;
}
module.exports = { memberName };
$f$, false)
) as f(path, content, locked)
where c.slug = 'night-shift-library'
on conflict (challenge_id, path) do update set content = excluded.content, is_locked = excluded.is_locked;
