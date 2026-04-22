import { Routes } from "@angular/router";
import { LoginComponent } from "./login/login.component";
import { VaultListComponent } from "./vault-list/vault-list.component";
import { CreateItemComponent } from "./create-item/create-item.component";
import { ViewItemComponent } from "./view-item/view-item.component";
import { SettingsComponent } from "./settings/settings.component";

export const routes: Routes = [
  { path: "", redirectTo: "/login", pathMatch: "full" },
  { path: "login", component: LoginComponent },
  { path: "vault", component: VaultListComponent },
  { path: "vault/create", component: CreateItemComponent },
  { path: "vault/item/:id", component: ViewItemComponent },
  { path: "settings", component: SettingsComponent },
];
