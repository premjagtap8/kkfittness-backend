import Profile from "./profile.model.js";

// single gym, so there is only ever one profile document
export const getProfile = () => Profile.findOne();

// creates the document on the first save, updates it after that
export const upsertProfile = (data) =>
  Profile.findOneAndUpdate(
    {},
    { $set: data },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );