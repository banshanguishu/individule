class LinkNode {
    value: any
    next: LinkNode | null

    constructor(value: any) {
        this.value = value
        this.next = null
    }
}

class LinkList {
    head: LinkNode | null
    length: number

    constructor() {
        this.head = null
        this.length = 0
    }

    append(value: any): boolean {
        const node = new LinkNode(value)

        if (null === this.head) {
            this.head = node
        } else {
            let current = this.head
            while (current.next !== null) {
                current = current.next
            }
            current.next = node
        }

        this.length += 1

        return true
    }

    getNodeByIndex(index: number): LinkNode {
        if (index < 0 || index >= this.length) return null

        let current = this.head
        let currentIndex = 0

        while (currentIndex < index) {
            current = current.next
            currentIndex += 1
        }

        return current
    }

    insert(index: number, value: any): boolean {
        if (index < 0 || index > this.length) return false

        const node = new LinkNode(value)

        if (index === 0) {
            node.next = this.head
            this.head = node
        } else {
            const prev = this.getNodeByIndex(index - 1)
            node.next = prev.next
            prev.next = node
        }

        this.length += 1

        return true
    }

    remove(index: number): any {
        if (index < 0 || index >= this.length) return null

        let removeNode = null

        if (index === 0) {
            removeNode = this.head
            this.head = this.head.next
        } else {
            const prev = this.getNodeByIndex(index - 1)
            removeNode = prev.next
            prev.next = prev.next.next || null
        }

        this.length -= 1

        return removeNode.value
    }

    print(): string {
        let result = []

        let current = this.head

        while (current !== null) {
            result.push(current.value)
            current = current.next
        }

        return result.join(' -> ')
    }
}

const lk = new LinkList()
lk.append("a")
lk.append("b")
lk.append("c")
