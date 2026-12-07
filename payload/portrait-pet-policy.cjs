/* Pure state rule: blur, occlusion and document.hidden never imply minimized. */
function portraitPetVisible(settings,windows){return !!settings?.portraitPet&&!!windows?.processAlive&&windows.mainCount>0&&(!settings.petMinimizedOnly||windows.allMinimized===true);}
module.exports={portraitPetVisible};
