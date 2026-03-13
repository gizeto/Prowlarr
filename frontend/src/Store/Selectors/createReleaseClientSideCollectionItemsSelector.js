import { createSelector, createSelectorCreator, defaultMemoize } from 'reselect';
import hasDifferentItemsOrOrder from 'Utilities/Object/hasDifferentItemsOrOrder';
import createClientSideCollectionSelector from './createClientSideCollectionSelector';

function filterItems(items, searchFilter) {
  const trimmedSearchFilter = (searchFilter || '').trim().toLowerCase();

  if (!trimmedSearchFilter) {
    return items;
  }

  const terms = trimmedSearchFilter.split(/\s+/);

  return items.filter((item) => {
    const searchValue = [
      item.title,
      item.sortTitle,
      item.indexer
    ].filter(Boolean).join(' ').toLowerCase();

    return terms.every((term) => searchValue.includes(term));
  });
}

function createUnoptimizedSelector(uiSection) {
  return createSelector(
    createClientSideCollectionSelector('releases', uiSection),
    (releases) => {
      const filteredItems = filterItems(releases.items, releases.searchFilter);
      const items = filteredItems.map((s) => {
        const {
          guid,
          sortTitle,
          indexerId
        } = s;

        return {
          guid,
          sortTitle,
          indexerId
        };
      });

      return {
        ...releases,
        items
      };
    }
  );
}

function movieListEqual(a, b) {
  return hasDifferentItemsOrOrder(a, b);
}

const createMovieEqualSelector = createSelectorCreator(
  defaultMemoize,
  movieListEqual
);

function createReleaseClientSideCollectionItemsSelector(uiSection) {
  return createMovieEqualSelector(
    createUnoptimizedSelector(uiSection),
    (releases) => releases
  );
}

export default createReleaseClientSideCollectionItemsSelector;
