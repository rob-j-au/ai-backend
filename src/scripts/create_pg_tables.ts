import { RepositoryHelper } from '../helpers/repository_helper';

(async () => {
  try {
    await RepositoryHelper.initRepositories(true);
    console.log(`Successfully created/updated postgres tables`);
  } catch (error) {
    console.log(`Error creating postgres tables: ${error.message}`);
  } finally {
    process.exit();
  }
})();
