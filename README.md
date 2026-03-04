# Ext40

This is a fast search engine for yugioh cards.

To generate such fast search results, all processing is handled locally on the user side and the card database needs to be downloaded once during the first search.
This may take a while, depending on your internet connection, but future searches can then use the already stored database.


## Search Features
Besides searching for card names and passwords a number of parameters can be used and combined for complex searches:

- `anything`, `n=anything`
  
  Searches for the card name (Japanese or English)
- `!anything`
  
  Searches for the exact password or name (Japanese or English)
- `-anysearch`
  
  Searches for anything which *doesn't* match the search
- `p=password`
  
  Searches for the password
- `en=name`
  
  Searches for the English name *(case-insensitive)*
- `jp=name`
  
  Searches for the Japanese name *(case-sensitive)*
- `o="some effect text"`
  
  Searches for rules text
- `r="ultra rare"`
  
  Searches for cards which have a certain rarity
- `lrl=2`
  
  Searches for cards with a certain level, rank or link rating (also supports <, <=, =>, >)
- `l=1`, `lv=1`
  
  Searches for cards with a certain level (also supports <, <=, =>, >)
- `rk=1`, `rnk=1`
  
  Searches for cards with a certain rank (also supports <, <=, =>, >)
- `lk=1`, `lnk=1`
  
  Searches for cards with a certain link rating (also supports <, <=, =>, >)
- `atk>=2000`
  
  Searches for cards with a certain atk value (also supports <, <=, =>, >)
- `def<1`
  
  Searches for cards with a certain def value (also supports <, <=, =>, >)
- `a="Visas Starfrost"`
  
  Searches for cards with either specifically mention that card/archetype OR have the search value as part of the card name (note: `a="Visas"` doesn't find cards mentioning `"Visas Starforst"` as most cards specify his full name)
- `atr=divine`, `atr=trap`
  
  Searches for cards with a specific attribute
- `t=xyz`, `t=tuner`, `t=wyrm`, `t=trap`, `t=light`
  
  Searches for cards with a specific (card) type or attribute
- `ft=dragon`
  
  Searches for cards with a specific flavor text

Use `''` or `""` if the search contains spaces.

`:` can be used instead of `=`.


## License, related Projects and Disclaimers
Ext40 and the developers are not directly affiliated with any rights holders, licensors, distributors, etc. Any data and images, whose copyright belongs to the said companies or people are used under the United States fair use policy and are for documentation, illustrative or educational purposes.

Yugioh card data has been sourced from Yugipedia.com via [yet-another-ygo-card-database](https://github.com/questionable-developing/yet-another-ygo-card-database).

[md5.js](https://github.com/emn178/js-md5) has been obtained under the MIT license.

script.js has been written by me and is published under the CC BY-NC-SA 4.0 license. In case other licenses are needed, please contact me via Github.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


