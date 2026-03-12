import { IAsset } from "../services/asset.service";
import { IAssetType } from "../services/assetType.service";
import { IParty } from "../services/party.service";
import { IRegion } from "../services/region.service";

export interface IMetaData {
  regions: IRegion[];
  parties: IParty[];
  assetTypes: IAssetType[];
  assets: IAsset[];
}

export const MetaDataInit: IMetaData = {
  regions: [],
  parties: [],
  assetTypes: [],
  assets: [],
};
