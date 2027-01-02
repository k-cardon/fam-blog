# Ideas for the family cookbook

Best value first. Pick any.

**Done:** servings that change the amounts, half and double for recipes without servings, no stock photos, and the latest Next.js 14.2 security update.

**Not wanted for now:** comments and "I made this".

Size: **small** is a few hours, **medium** is a day or two, **large** is several days.

## Do first

1. **Cooking times.** Show "20 minutes to make, 1 hour to bake" at the top, beside the servings. Importing could fill these in, since most recipe sites publish them.
   *Why:* it answers "can I make this tonight?" [King Arthur][1] puts times at the top. In [one survey][2], 81.5% of home cooks found an overview like this useful.
   *Small. Database change: yes.*

2. **The story behind the recipe, and the original card.** A short "where this came from", and a photo of the handwritten card.
   *Why:* this is what a family cookbook has that other sites don't, and a handwritten card can't be replaced.
   *Medium. Database change: yes.*

## Do next

3. **Step-by-step cooking view.** One large step at a time, with its ingredients beside it.
   *Why:* no scrolling with messy hands. [Research on cooks][4] found steps are easier to follow with the ingredients included, and that cooks read ahead, so it must be easy to move around. In the [survey][2], 80.8% said they would use one.
   *Medium. Database change: no.*

4. **Favorites.** Each person saves the recipes they love.
   *Why:* quicker than searching for the same ten dinners.
   *Small. Database change: yes.*

5. **Let a helper edit.** The owner of a recipe, or one family editor, can let someone else fix it.
   *Why:* today only the person who added a recipe can change it, so a typo waits for them.
   *Medium. Database change: yes.*

## Nice to have

6. **Make it an app on the phone.** Add it to the home screen and open recent recipes with no signal.
   *Why:* useful at a cabin or in a shop. The recipes are private, so saved copies must be cleared on signing out.
   *Medium. Database change: no.*

7. **Shopping list.** Pick a few recipes and get one list to tick off or text to someone.
   *Why:* helps with the weekly shop and big holiday meals.
   *Medium. Database change: no, or yes to share a live list.*

8. **Holiday collections.** "Thanksgiving", "Birthdays", "Great-Grandma's".
    *Why:* families cook by occasion. New tags would be a quick start.
    *Small with tags, and no database change. Medium with cover pages, which needs one.*

9. **A printed book.** Turn all the recipes, or a collection, into a PDF to print.
    *Why:* a good gift, and a backup on paper.
    *Large. Database change: no.*

## Behind the scenes

- **Move to the newest Next.js.** The site has the latest security update for version 14.2, but some fixes only come with newer versions. *Medium. Database change: no.*
- **Make recipe photos private.** Recipes need a sign-in, but anyone with a photo's exact address can open it. *Medium. Database change: no.*

## About the sources

The [survey][2] asked 354 home cooks. The company behind it sells cooking-page tools, so treat its numbers as a hint. The [research on cooks][4] is a University of York PhD thesis. Ideas without a link are my own judgement.

[1]: https://www.kingarthurbaking.com/recipes/banana-bread-recipe
[2]: https://allspicelabs.com/data/study
[4]: https://etheses.whiterose.ac.uk/id/eprint/5158/
