# Footnotes

This is footnote[^hi].

[^hi]: Here is the footnote definition.

## Footnotes[^heading]

Here is footnotes[^1][^note-2][^bignote].

### Footnotes in Lists

- List item[^3]
  - Nested item[^4]

1. Ordered list[^5]

### Footnotes in Blockquotes

> Blockquote[^6].

### Footnotes in Links

Here is a [link[^link]](https://example.com) in the text.

### Complex Nested Footnotes

This is a **bold text[^bold]** and _italic[^italic]_.

### Tables in Footnotes

Table between paragraphs[^table], only a table[^table-only] and HTML table[^table-html].

### HTML in Footnotes

Paragraphs, a blockquote, a list and code in HTML[^html].

### Empty Footnotes

No content[^empty]. List between paragraphs[^list].

### Repeated and Nested References

Again[^1], again in a [link[^1]](https://example.com) and from a footnote[^refer].

### Footnotes Starting with Blocks

A list[^start-list], a task list[^start-task], a heading[^start-heading], code[^start-code], a blockquote[^start-quote] and a thematic break[^start-break].

[^1]: Footnote definition.

[^note-2]: String identifier with dashes.

[^3]: Unordered list.

[^4]: Nested list item.

[^5]: Ordered list.

[^6]: Blockquote.

[^heading]: Heading.

[^link]: Link to [example.com](https://example.com/).

[^bold]: **Bold** text.

[^italic]: _Italic_ text.

[^bignote]: Here’s one with multiple paragraphs and code.

    Indent paragraphs to include them in the footnote.

    ```js
    function add(a, b) {
      return a + b;
    }
    ```

    > Blockquote in a footnote.
    >
    > > Nested blockquote in a footnote.

    Add as many paragraphs as you like.

[^table]: Before the table.

    | a   | b   |
    | --- | --: |
    | c   | d   |

    After the table.

[^table-only]:
    | a   |
    | --- |
    | b   |

    | c   |
    | --- |
    | d   |

[^table-html]: Before the table.

    <table><tr><td>a</td></tr></table>

[^html]: <p>Paragraph</p><blockquote><p>Blockquote</p></blockquote><ul><li>Item</li></ul><pre>Code</pre>

[^empty]:

[^start-list]: - Item

    - Another item

[^start-task]: - [ ] Task

    - [x] Done

[^start-heading]: # Heading

    Text.

[^start-code]: ```
    code
    ```

[^start-quote]: > Quote.

[^start-break]: ***

    Text.

[^list]: Before the list.

    - a
    - b

    After the list.

[^refer]: Refers to a footnote in the body[^1], itself[^refer] and one only in footnotes[^nested].

[^nested]: Referenced only from a footnote.

[^1]: Duplicate definition, which is ignored.
