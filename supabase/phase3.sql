delete from tests where challenge_id = (select id from challenges where slug = 'night-shift-library');
delete from hints where challenge_id = (select id from challenges where slug = 'night-shift-library');

insert into tests (challenge_id, name, code, is_hidden)
select c.id, t.name, t.code, t.hidden from challenges c, (values
('1. Call numbers sort by value', $t$const { sortCallNumbers } = load("sortBooks");
assert.deepStrictEqual(sortCallNumbers([100, 25, 3]), [3, 25, 100]);$t$, false),
('2. Looking keeps the waiting list', $t$const { nextInLine } = load("waitingList");
const q = ["Asha", "Ben"];
assert.strictEqual(nextInLine(q), "Asha");
assert.deepStrictEqual(q, ["Asha", "Ben"]);$t$, false),
('3. Fines add as numbers', $t$const { addFines } = load("fines");
assert.strictEqual(addFines("20", "10"), 30);$t$, false),
('4. The first shelf is found', $t$const { findShelf } = load("shelves");
assert.strictEqual(findShelf(["A", "B"], "A"), "Shelf 1");$t$, false),
('5. Reminders use the right name', $t$const { makeReminders } = load("reminders");
assert.strictEqual(makeReminders(["Asha", "Ben"])[0](), "Asha, your book is due");$t$, false),
('6. Member name is returned', $t$const { memberName } = load("members");
assert.strictEqual(await memberName(async () => ({ name: "Asha" }), 1), "Asha");$t$, false),
('h1', $t$const { sortCallNumbers } = load("sortBooks");
const a = [9, 80, 700, 5];
assert.deepStrictEqual(sortCallNumbers(a), [5, 9, 80, 700]);
assert.deepStrictEqual(a, [9, 80, 700, 5]);$t$, true),
('h2', $t$const { nextInLine } = load("waitingList");
const q = ["Zed"];
assert.strictEqual(nextInLine(q), "Zed");
assert.strictEqual(nextInLine(q), "Zed");
assert.strictEqual(nextInLine([]), undefined);$t$, true),
('h3', $t$const { addFines } = load("fines");
assert.strictEqual(addFines("0", "5"), 5);
assert.strictEqual(addFines("2.5", "1"), 3.5);$t$, true),
('h4', $t$const { findShelf } = load("shelves");
assert.strictEqual(findShelf(["A", "B"], "B"), "Shelf 2");
assert.strictEqual(findShelf(["A", "B"], "Z"), "Not found");$t$, true),
('h5', $t$const { makeReminders } = load("reminders");
const names = ["A", "B", "C"];
assert.deepStrictEqual(makeReminders(names).map((f) => f()), names.map((n) => n + ", your book is due"));$t$, true),
('h6', $t$const { memberName } = load("members");
const fetch = (id) => new Promise((done) => setTimeout(() => done({ name: "N" + id }), 20));
assert.strictEqual(await memberName(fetch, 7), "N7");$t$, true)
) as t(name, code, hidden) where c.slug = 'night-shift-library';

insert into hints (challenge_id, position, body)
select c.id, h.position, h.body from challenges c, (values
(1, 'Sorting: how does sort() compare items when you give it no instructions?'),
(2, 'Waiting list: which array methods change the array, and which only read it?'),
(3, 'Fines: what type is each value before you use +?'),
(4, 'Shelves: what does indexOf return for the first item, and for a missing one?'),
(5, 'Reminders: how many "name" variables does a var inside a loop create?'),
(6, 'Members: what do you get back from an async lookup before it finishes?')
) as h(position, body) where c.slug = 'night-shift-library';
