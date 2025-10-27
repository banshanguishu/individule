var LinkNode = /** @class */ (function () {
  function LinkNode(value) {
    this.value = value
    this.next = null
  }
  return LinkNode
})()
var LinkList = /** @class */ (function () {
  function LinkList() {
    this.head = null
    this.length = 0
  }
  LinkList.prototype.append = function (value) {
    var node = new LinkNode(value)
    if (null === this.head) {
      this.head = node
    } else {
      var current = this.head
      while (current.next !== null) {
        current = current.next
      }
      current.next = node
    }
    this.length += 1
    return true
  }
  LinkList.prototype.getNodeByIndex = function (index) {
    if (index < 0 || index >= this.length) return null
    var current = this.head
    var currentIndex = 0
    while (currentIndex < index) {
      current = current.next
      currentIndex += 1
    }
    return current
  }
  LinkList.prototype.insert = function (index, value) {
    if (index < 0 || index > this.length) return false
    var node = new LinkNode(value)
    if (index === 0) {
      node.next = this.head
      this.head = node
    } else {
      var prev = this.getNodeByIndex(index - 1)
      node.next = prev.next
      prev.next = node
    }
    this.length += 1
    return true
  }
  LinkList.prototype.remove = function (index) {
    if (index < 0 || index >= this.length) return null
    var removeNode = null
    if (index === 0) {
      removeNode = this.head
      this.head = this.head.next
    } else {
      var prev = this.getNodeByIndex(index - 1)
      removeNode = prev.next
      prev.next = prev.next.next || null
    }
    this.length -= 1
    return removeNode.value
  }
  LinkList.prototype.print = function () {
    var result = []
    var current = this.head
    while (current !== null) {
      result.push(current.value)
      current = current.next
    }
    return result.join(' -> ')
  }
  return LinkList
})()

var lk = new LinkList()
lk.append('a')
lk.append('b')
lk.append('c')

console.log('lk=', lk.print())

const start = performance.now()
for (let i = 0; i < 10000; i += 1) {
    lk.insert(0, i)
}
const end = performance.now()
console.log('lk======', end - start)

// var ar = new Array()
// ar.push('a', 'b', 'c')

// console.log('ar=', ar.join(' -> '))

// const start = performance.now()
// for (let i = 0; i < 10000; i += 1) {
//   ar.unshift(i)
// }
// const end = performance.now()
// console.log('ar======', end - start)
