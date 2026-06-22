import { PendingDeploy } from '@/casper/interfaces';
import { WhereOptions } from 'sequelize';
import { IDataset } from './idataset';
import { DeployStates, Entities } from '@/constants';
import { Dataset } from './dataset';

export async function getPendingDeploys(): Promise<PendingDeploy[]> {
  const where: WhereOptions<IDataset> = {
    deployStatus: DeployStates.PROCESSING,
  };

  const datasets = await Dataset.findAll({ where });
  const result = datasets.map(d => ({
    type: Entities.DATASETS,
    hash: d.deployHash,
  }));

  return result;
}
