"use client";

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { uploadImage, uploadImageFromUrl } from '../actions/uploadImage'; 
import { shrinkImage } from '@/lib/shrinkImage';
import { numberSteps, removeStepNumbers, splitIngredient } from '@/lib/recipeText';
import { MAX_SERVINGS } from '@/lib/servings';
import { Recipe } from '@/interfaces/recipe'; 
import { ErrorMessage } from './error-message';

interface RecipeFormProps {
  existingRecipe?: Recipe | null;
  defaultAuthor?: string;
}

const availableTags = ['Appetizer', 'Main', 'Side', 'Dessert', 'Drink', 'Snack', 'Breakfast', 'Vegan', 'Vegetarian', 'Dairy free', 'Kids', 'Other'];

const RecipeForm: React.FC<RecipeFormProps> = ({ existingRecipe = null, defaultAuthor = '' }) => {
  const router = useRouter();
  const isUpdating = !!existingRecipe;
  // Step numbers are taken off for editing and put back when saving, unless they don't simply run 1, 2, 3.
  const unnumberedSteps = existingRecipe && removeStepNumbers(existingRecipe.instructions);
  const [numbersSteps] = useState<boolean>(!existingRecipe || unnumberedSteps !== null);

  const [title, setTitle] = useState<string>(existingRecipe?.title ?? '');
  const [slug, setSlug] = useState<string>(existingRecipe?.slug ?? '');
  const [ingredients, setIngredients] = useState<Array<{ amount: string; name: string }>>(
    existingRecipe?.ingredients.length ? existingRecipe.ingredients.map(splitIngredient) : [{ amount: '', name: '' }]
  );
  const [instructions, setInstructions] = useState<string>(unnumberedSteps ?? existingRecipe?.instructions ?? '');
  const [notes, setNotes] = useState<string>(existingRecipe?.notes ?? '');
  const [author, setAuthor] = useState<string>(existingRecipe?.author ?? defaultAuthor);
  const [servings, setServings] = useState<string>(existingRecipe?.servings?.toString() ?? '');
  const [link, setLink] = useState<string>(existingRecipe?.link ?? '');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>('');
  const [importedImage, setImportedImage] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>(existingRecipe?.tags ?? []);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [importUrl, setImportUrl] = useState<string>('');
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const ingredientList = useRef<HTMLUListElement>(null);
  const focusNewIngredient = useRef(false);

  // Older recipes can have tags that are no longer offered.
  const tags = [...availableTags, ...(existingRecipe?.tags ?? []).filter((tag) => !availableTags.includes(tag))];

  useEffect(() => {
    if (!imageFile) {
      setFilePreview('');
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setFilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  useEffect(() => {
    if (!focusNewIngredient.current) return;
    focusNewIngredient.current = false;
    ingredientList.current?.querySelector<HTMLInputElement>('li:last-child input')?.focus();
  }, [ingredients]);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-') 
      .substring(0, 100);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    setSlug(generateSlug(newTitle)); 
  };

  const handleIngredientChange = (index: number, field: 'amount' | 'name', value: string) => {
    const newIngredients = [...ingredients];
    newIngredients[index][field] = value;
    setIngredients(newIngredients);
  };
  
  const addIngredient = () => {
    focusNewIngredient.current = true;
    setIngredients([...ingredients, { amount: '', name: '' }]);
  };
  
  const removeIngredient = (index: number) => {
    const newIngredients = ingredients.filter((_, i) => i !== index);
    setIngredients(newIngredients);
  };
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
  };

  const clearFile = () => {
    setImageFile(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const handleTagChange = (tag: string) => {
    setSelectedTags((prevSelected) =>
      prevSelected.includes(tag)
        ? prevSelected.filter((t) => t !== tag) // Deselect tag
        : [...prevSelected, tag] // Select tag
    );
  };

  const handleImport = async () => {
    setIsImporting(true);
    setImportError(null);
    setImportMessage(null);
    setSavedSlug(null);

    try {
      const res = await fetch('/api/import-recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: importUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setTitle(data.title);
      setSlug(generateSlug(data.title));
      setIngredients(data.ingredients.length ? data.ingredients.map(splitIngredient) : [{ amount: '', name: '' }]);
      setInstructions(data.instructions);
      setServings(data.servings?.toString() ?? '');
      setLink(data.link);
      setImportedImage(data.image || '');
      setImportMessage('Recipe imported. Check the recipe, photo and author, add tags, then save it.');
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Could not import that recipe');
    } finally {
      setIsImporting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    setError(null);
    setImportMessage(null);
    setSavedSlug(null);
  
    try {
      let uploadedImageURL = existingRecipe?.image || '';
      let photoFailed = false;
  
      if (imageFile) {
        // Stops here if the photo can't be read, so a different one can be chosen before saving.
        const photo = await shrinkImage(imageFile);
        const formData = new FormData();
        formData.append('file', photo);
        try {
          const result = await uploadImage(formData);
          uploadedImageURL = result?.url || '';
        } catch (error) {
          console.error('Image upload error:', error);
          photoFailed = true;
        }
      } else if (importedImage) {
        try {
          uploadedImageURL = (await uploadImageFromUrl(importedImage)).url;
        } catch (error) {
          console.error('Image import error:', error);
          photoFailed = true;
        }
      }
  
      const formattedIngredients = ingredients
        .filter(ing => ing.amount.trim() !== '' || ing.name.trim() !== '')
        .map(ing => `${ing.amount} ${ing.name}`.trim());
  
      const formattedInstructions = numbersSteps ? numberSteps(instructions) : instructions;

      const recipeData = {
        title,
        slug,
        ingredients: formattedIngredients,
        instructions: formattedInstructions,
        author,
        link,
        image: uploadedImageURL,
        servings,
        tags: selectedTags,
        notes,
      };
  
      const endpoint = isUpdating ? `/api/update-recipe/${existingRecipe?.slug}` : '/api/create-recipe';
      const method = isUpdating ? 'PUT' : 'POST';
  
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(recipeData),
      });
  
      if (!res.ok) {
        const problem = res.status === 409 ? (await res.json()).error : null;
        throw new Error(problem ?? "The recipe couldn't be saved. Please try again.");
      }
  
      const savedRecipe = await res.json();
      setSavedSlug(savedRecipe.slug);
      if (photoFailed) {
        setError("The recipe was saved, but its photo couldn't be. You can add one by editing the recipe.");
      }
  
      if (!existingRecipe) {
        setTitle('');
        setSlug('');
        setIngredients([{ amount: '', name: '' }]);
        setInstructions('');
        setAuthor(defaultAuthor);
        setServings('');
        setLink('');
        setImportUrl('');
        setImportedImage('');
        setSelectedTags([]);
        setNotes('');
      }
      clearFile();
      // Drops pages the browser kept from before the change.
      router.refresh();
    } catch (error) {
      console.error('Error:', error);
      setError(error instanceof Error ? error.message : 'An unexpected error occurred');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteRecipe = async () => {
    if (!existingRecipe || !existingRecipe.slug) {
      setError("Cannot delete: Recipe not found");
      return;
    }
  
    if (window.confirm(`Delete "${existingRecipe.title}"? This can't be undone.`)) {
      try {
        const res = await fetch(`/api/delete-recipe`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ slug: existingRecipe.slug }),
        });
  
        if (!res.ok) {
          throw new Error("The recipe couldn't be deleted. Please try again.");
        }
  
        router.push('/recipe-index');
        router.refresh();
      } catch (error) {
        console.error('Error:', error);
        setError(error instanceof Error ? error.message : 'An unexpected error occurred while deleting the recipe');
      }
    }
  };

  const photo = filePreview || importedImage || existingRecipe?.image;
  const label = 'mb-1.5 block font-bold';
  const sectionHeading = 'mb-3 font-display text-2xl text-leaf-dark';

  return (
    <div className="page max-w-6xl pt-8 md:pt-12">
      <h1 className="mb-6 font-display text-4xl text-leaf-dark md:text-5xl">
        {isUpdating ? 'Edit recipe' : 'Add a recipe'}
      </h1>
      {!isUpdating && (
        <div className="mb-10 rounded-xl bg-leaf-pale p-5">
          <label htmlFor="importUrl" className={label}>Import from a link (optional)</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="url"
              id="importUrl"
              value={importUrl}
              onChange={(e) => setImportUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && importUrl.trim() && !isImporting) handleImport();
              }}
              placeholder="https://..."
              className="field"
            />
            <button type="button" onClick={handleImport} disabled={isImporting || !importUrl.trim()} className="button">
              {isImporting ? 'Importing...' : 'Import'}
            </button>
          </div>
          {importError && <div className="mt-3"><ErrorMessage>{importError}</ErrorMessage></div>}
          {importMessage && <p role="status" className="message mt-3 border-leaf bg-white">{importMessage}</p>}
        </div>
      )}
      <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <div className="min-w-0 space-y-9">
          <div>
            <label htmlFor="title" className={label}>Title</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={handleTitleChange}
              required
              className="field text-xl font-bold"
            />
          </div>

          <div>
            <h2 className={sectionHeading}>Ingredients</h2>
            <p className="mb-3 text-ink-soft">
              To group ingredients, add a line that ends with a colon, like &ldquo;For the sauce:&rdquo;
            </p>
            <ul ref={ingredientList} className="space-y-2">
              {ingredients.map((ingredient, index) => (
                <li
                  key={index}
                  className="flex gap-2"
                  onKeyDown={(e) => {
                    // Enter starts the next ingredient instead of saving a half-written recipe.
                    if (e.key !== 'Enter' || e.nativeEvent.isComposing || !(e.target instanceof HTMLInputElement)) return;
                    e.preventDefault();
                    addIngredient();
                  }}
                >
                  <input
                    type="text"
                    value={ingredient.amount}
                    onChange={(e) => handleIngredientChange(index, 'amount', e.target.value)}
                    aria-label={`Amount ${index + 1}`}
                    placeholder="Amount"
                    className="field !w-24 shrink-0 sm:!w-36"
                  />
                  <input
                    type="text"
                    value={ingredient.name}
                    onChange={(e) => handleIngredientChange(index, 'name', e.target.value)}
                    aria-label={`Ingredient ${index + 1}`}
                    placeholder="Ingredient"
                    className="field min-w-0"
                  />
                  {ingredients.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeIngredient(index)}
                      aria-label={`Remove ingredient ${index + 1}`}
                      className="w-12 shrink-0 rounded-lg text-2xl text-ink-soft transition-colors hover:bg-tomato-pale hover:text-tomato"
                    >
                      &times;
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <button type="button" onClick={addIngredient} className="button-quiet mt-3">
              Add ingredient
            </button>
          </div>

          <div>
            <label htmlFor="instructions" className={`${sectionHeading} block`}>Method</label>
            <p id="instructions-help" className="mb-3 text-ink-soft">
              {numbersSteps
                ? 'Put each step on its own line. They are numbered for you.'
                : 'Put each step on its own line, with its number if you want one.'}
            </p>
            <textarea
              id="instructions"
              aria-describedby="instructions-help"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              required
              rows={12}
              className="field leading-relaxed"
            />
          </div>

          <div>
            <label htmlFor="notes" className={label}>Notes (optional)</label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="field leading-relaxed"
            />
          </div>
        </div>

        <div className="min-w-0 space-y-8">
          <div>
            <label htmlFor="image" className={label}>Photo (optional)</label>
            {photo && (
              <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-xl border border-line bg-white">
                {photo === existingRecipe?.image ? (
                  <Image src={photo} alt="Current photo" fill sizes="(min-width: 1024px) 352px, 100vw" className="object-cover" />
                ) : (
                  // A plain img, since next/image only allows our own bucket
                  <img
                    src={photo}
                    alt={filePreview ? 'Chosen photo' : 'Imported recipe photo'}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            )}
            <input
              ref={fileInput}
              type="file"
              id="image"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full text-ink-soft file:mr-3 file:min-h-[3rem] file:cursor-pointer file:rounded-lg file:border file:border-solid file:border-leaf file:bg-white file:px-4 file:font-bold file:text-leaf"
            />
            {(imageFile || importedImage) && (
              <button
                type="button"
                onClick={() => (imageFile ? clearFile() : setImportedImage(''))}
                className="text-link min-h-[2.75rem]"
              >
                {imageFile ? 'Remove chosen photo' : 'Remove imported photo'}
              </button>
            )}
          </div>

          <fieldset>
            <legend className={label}>Tags</legend>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <label
                  key={tag}
                  className="chip cursor-pointer gap-2 has-[:checked]:border-leaf has-[:checked]:bg-leaf-pale has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-leaf"
                >
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(tag)}
                    onChange={() => handleTagChange(tag)}
                    className="h-4 w-4 accent-leaf"
                  />
                  {tag}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="servings" className={label}>Servings (optional)</label>
            <input
              type="number"
              id="servings"
              aria-describedby="servings-help"
              inputMode="numeric"
              min={1}
              max={MAX_SERVINGS}
              step={1}
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              className="field !w-28"
            />
            <p id="servings-help" className="mt-1.5 text-ink-soft">How many people the amounts are for.</p>
          </div>

          <div>
            <label htmlFor="author" className={label}>Whose recipe is it?</label>
            <input
              type="text"
              id="author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
              className="field"
            />
          </div>

          <div>
            <label htmlFor="link" className={label}>Link or source (optional)</label>
            <input type="text" id="link" value={link} onChange={(e) => setLink(e.target.value)} className="field" />
          </div>

          <div className="space-y-3 border-t border-line pt-6">
            <button type="submit" disabled={isUploading} className="button w-full text-lg">
              {isUploading ? 'Saving...' : isUpdating ? 'Save changes' : 'Save recipe'}
            </button>
            {savedSlug && (
              <p role="status" className="message border-leaf bg-leaf-pale">
                {isUpdating ? 'Your changes are saved.' : 'Your recipe is in the cookbook.'}{' '}
                <Link href={`/recipes/${savedSlug}`} className="text-link">See the recipe</Link>
              </p>
            )}
            {error && <ErrorMessage>{error}</ErrorMessage>}
            {isUpdating && (
              <button
                type="button"
                onClick={handleDeleteRecipe}
                className="min-h-[3rem] w-full rounded-lg font-bold text-tomato transition-colors hover:bg-tomato-pale"
              >
                Delete recipe
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default RecipeForm;
