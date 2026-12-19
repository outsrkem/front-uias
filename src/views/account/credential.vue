<!-- src/views/account/credential.vue -->
<template>
    <div>
        <div class="my_refresh">
            <div>
                <el-space>
                    <el-button size="small" type="primary" :disabled="buttonDisable" @click="onOpenCreateCredential"> 新增访问凭据 </el-button>
                    <el-button size="small" type="primary" :loading="loading" @click="onRefresh"> 刷新 </el-button>
                    <el-text>最多可创建{{ quota }}个访问凭据。 </el-text>
                </el-space>
            </div>
        </div>

        <el-table :data="tableData" style="width: 100%" v-loading="loading">
            <el-table-column type="index" label="#" width="50" />
            <el-table-column prop="access" label="凭据">
                <template #default="scope">
                    <span class="access-text">{{ scope.row.access }}</span>
                </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" show-overflow-tooltip />
            <el-table-column prop="status" label="状态">
                <template #default="scope">
                    <div class="icon" v-if="scope.row.status === 'active'">
                        <el-icon :size="14" style="color: #50d4ab; padding-right: 5px">
                            <SuccessFilled />
                        </el-icon>
                        <span>启用</span>
                    </div>
                    <div class="icon" v-else>
                        <el-icon :size="14" style="color: #adb0b8; padding-right: 5px">
                            <RemoveFilled />
                        </el-icon>
                        <span>停用</span>
                    </div>
                </template>
            </el-table-column>
            <el-table-column prop="create_time" label="创建时间">
                <template #default="scope">
                    {{ formatDate(scope.row.create_time) }}
                </template>
            </el-table-column>
            <el-table-column prop="last_use_at" label="最近使用时间">
                <template #default="scope">
                    {{ formatDate(scope.row.last_use_at) || "--" }}
                </template>
            </el-table-column>
            <el-table-column label="操作">
                <template #default="scope">
                    <el-space>
                        <el-button link type="primary" @click="onEditCredential(scope.row)"> 编辑 </el-button>
                        <el-button link type="primary" v-if="scope.row.status === 'active'" @click="onSwitchStatus(scope.row)"> 停用 </el-button>
                        <el-button link type="primary" v-else @click="onSwitchStatus(scope.row)"> 启用 </el-button>
                        <el-button link type="primary" @click="onDeleteCredential(scope.row)"> 删除 </el-button>
                    </el-space>
                </template>
            </el-table-column>
        </el-table>

        <!-- Edit dialog -->
        <el-dialog v-model="editDialogVisible" title="编辑" width="500px" :close-on-click-modal="false" draggable>
            <div style="margin: 0 20px">
                <el-form :model="editForm" label-width="auto" label-position="left">
                    <el-form-item label="凭据" style="margin-bottom: 0">
                        <el-text>{{ editForm.access }}</el-text>
                    </el-form-item>
                    <el-form-item label="创建时间">
                        <el-text>{{ formatDate(editForm.create_time) }}</el-text>
                    </el-form-item>
                    <el-form-item label="描述">
                        <el-input
                            v-model="editForm.description"
                            type="textarea"
                            maxlength="60"
                            show-word-limit
                            :autosize="{ minRows: 3, maxRows: 3 }"
                            placeholder="请输入描述信息" />
                    </el-form-item>
                </el-form>
                <div class="dialog-footer">
                    <el-button style="width: 120px" @click="editDialogVisible = false">取消</el-button>
                    <el-button style="width: 120px" type="primary" :loading="editButtonLoading" @click="onSubmitEditCredential">确定</el-button>
                </div>
            </div>
        </el-dialog>

        <!-- Create dialog -->
        <el-dialog v-model="createDialogVisible" title="新增访问凭据" width="500px" :close-on-click-modal="false" draggable>
            <div style="margin: 0 20px">
                <div class="hint-message">
                    <el-text>
                        <el-icon style="color: #1476ff"><WarningFilled /></el-icon>
                        <span style="margin-left: 5px">
                            如果访问凭据泄露，会带来数据泄露风险，且每个访问凭据仅能下载一次，为了账号安全性，建议您定期更换并妥善保存访问凭据。
                        </span>
                    </el-text>
                </div>
                <el-form :model="createForm" label-width="auto" label-position="top">
                    <el-form-item label="请输入凭据的描述信息">
                        <el-input
                            v-model="createForm.description"
                            type="textarea"
                            maxlength="60"
                            show-word-limit
                            :autosize="{ minRows: 3, maxRows: 3 }"
                            placeholder="凭据描述信息" />
                    </el-form-item>
                </el-form>
                <div class="dialog-footer">
                    <el-button style="width: 120px" @click="createDialogVisible = false">取消</el-button>
                    <el-button style="width: 120px" type="primary" :loading="createButtonLoading" @click="onSubmitCreateCredential">创建</el-button>
                </div>
            </div>
        </el-dialog>

        <!-- Save credential dialog -->
        <el-dialog v-model="SaveCredential.DialogVisible" title="保存访问凭据" width="500px" :close-on-click-modal="false">
            <div class="save-credential-top">
                <div class="hint-message">
                    <el-text>
                        <el-icon style="color: #1476ff"><WarningFilled /></el-icon>
                        <span style="margin-left: 5px">{{ SaveCredential.hintText }}</span>
                    </el-text>
                </div>
                <el-tooltip content="复制凭据" placement="left-start">
                    <el-button link @click="onCopyCredential">
                        <el-icon :size="18"><DocumentCopy /></el-icon>
                    </el-button>
                </el-tooltip>
            </div>
            <div class="code-container" @click="SaveCredential.showFullCode = true">
                <pre class="codepre">{{ SaveCredential.Data }}</pre>
                <transition name="fade">
                    <div class="overlay" v-if="!SaveCredential.showFullCode">
                        <span class="overlay-text">{{ SaveCredential.overlayText }}</span>
                    </div>
                </transition>
            </div>
        </el-dialog>

        <!-- Delete dialog -->
        <el-dialog v-model="deleteDialogVisible" title="确定删除该访问凭据？" width="800px" :close-on-click-modal="false" draggable>
            <div style="margin: 0 20px">
                <div class="hint-message">
                    <el-text>
                        <el-icon style="color: #1476ff"><WarningFilled /></el-icon>
                        <span style="margin-left: 5px"> 删除后该凭据将无法再继续使用，且删除操作无法恢复，请谨慎删除。 </span>
                    </el-text>
                </div>
                <el-table :data="deleteFrom" style="width: 100%; margin-bottom: 20px">
                    <el-table-column prop="access" label="凭据" />
                    <el-table-column prop="description" label="描述" show-overflow-tooltip />
                    <el-table-column prop="created_at" label="创建时间">
                        <template #default="scope">
                            {{ formatDate(scope.row.create_time) }}
                        </template>
                    </el-table-column>
                </el-table>
                <div class="dialog-footer">
                    <el-button style="width: 120px" @click="deleteDialogVisible = false">取消</el-button>
                    <el-button style="width: 120px" type="primary" :loading="deleteButtonLoading" @click="onSubmitDeleteCredential">确定</el-button>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import { RemoveFilled, WarningFilled, SuccessFilled, DocumentCopy } from "@element-plus/icons-vue";
import { withDelay } from "../../utils/common.js";
import { msgcon } from "../../utils/message.js";
import { formatTime } from "../../utils/date.js";
import { GetCredential, DeleteCredential, EditCredential, CreateCredential } from "../../api/index.js";

export default {
    name: "CredentialTab",
    props: {
        vdata: {
            type: Object,
            default: () => ({ id: "" }),
        },
    },
    components: {
        WarningFilled,
        RemoveFilled,
        SuccessFilled,
        DocumentCopy,
    },
    data() {
        return {
            quota: 0,
            tableData: [],
            loading: true,
            // Edit
            editDialogVisible: false,
            editForm: {
                id: "",
                access: "",
                create_time: "",
                description: "",
            },
            editButtonLoading: false,
            editSubmitFlag: 1, // 1=submittable, 0=submitting
            // Create
            buttonDisable: true,
            createDialogVisible: false,
            createForm: { description: "" },
            createButtonLoading: false,
            createSubmitFlag: 1, // 1=submittable, 0=submitting
            // Delete
            deleteDialogVisible: false,
            deleteFrom: [],
            deleteButtonLoading: false,
            deleteSubmitFlag: 1, // 1=submittable, 0=submitting
            // Save
            SaveCredential: {
                DialogVisible: false,
                Data: null,
                hintText: "密钥信息只展示一次，请复制并妥善保存。",
                overlayText: "点击查看密钥信息",
                showFullCode: false,
            },
        };
    },
    methods: {
        handleClickCode() {
            this.SaveCredential.showFullCode = true;
        },

        // ------------------------- Copy text -------------------------
        async copyText(text) {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
            } else {
                this.fallbackCopy(text);
            }
        },

        // Fallback copy: workaround for HTTP intranet environments (execCommand is deprecated but has no replacement yet)
        fallbackCopy(text) {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            // @ts-ignore execCommand is deprecated, kept as a fallback for HTTP environments
            const ok = document.execCommand("copy");
            document.body.removeChild(ta);
            if (!ok) {
                throw new Error("copy failed");
            }
        },

        // Copy credential
        async onCopyCredential() {
            const raw = this.SaveCredential.Data;
            if (!raw) {
                this.$message.warning(msgcon("没有可复制的内容"));
                return;
            }
            // Support both string and object data shapes
            const text = typeof raw === "string" ? raw : JSON.stringify(raw, null, 2);
            try {
                await this.copyText(text);
                this.$message.success(msgcon("复制成功"));
            } catch {
                this.$message.error(msgcon("复制失败"));
            }
        },

        // Simplified date formatting
        formatDate: formatTime,

        // Fetch credential list
        async loadGetCredential() {
            this.loading = true;
            try {
                const res = await withDelay(() => GetCredential({ uid: this.vdata.id }));
                this.tableData = res.payload?.items || [];
                this.quota = res.payload?.quota || 0;
                this.buttonDisable = this.tableData.length >= this.quota;
            } finally {
                this.loading = false;
            }
        },

        // Delete credential
        async loadDeleteCredential(cid) {
            this.deleteButtonLoading = true;
            try {
                await withDelay(() => DeleteCredential({ uid: this.vdata.id, cid }));
                this.deleteDialogVisible = false;
                this.$message.success(msgcon("删除成功"));
            } catch (err) {
                this.deleteSubmitFlag = 1;
                const msg = err.data?.metadata?.message || "未知错误";
                this.$message.error(msgcon(`删除失败：${msg}`));
            } finally {
                this.deleteButtonLoading = false;
                this.onRefresh();
            }
        },

        // Edit credential
        async loadEditCredential(cid, data) {
            this.editButtonLoading = true;
            try {
                await withDelay(() => EditCredential({ uid: this.vdata.id, cid }, data));
                this.editDialogVisible = false;
                this.$message.success(msgcon("操作成功"));
            } catch (err) {
                this.editSubmitFlag = 1;
                const msg = err.data?.metadata?.message || "操作失败";
                this.$message.error(msgcon(`操作失败：${msg}`));
            } finally {
                this.editButtonLoading = false;
                this.onRefresh();
            }
        },

        // Create credential
        async loadCreateCredential(data) {
            this.createButtonLoading = true;
            try {
                const res = await withDelay(() => CreateCredential({ uid: this.vdata.id }, data));
                this.createDialogVisible = false;
                this.$message.success(msgcon("创建成功"));
                this.createForm.description = "";
                this.SaveCredential.Data = res.payload;
                this.SaveCredential.showFullCode = false;
                this.SaveCredential.DialogVisible = true;
            } catch (err) {
                this.createSubmitFlag = 1;
                const msg = err.data?.metadata?.message || "创建失败";
                this.$message.error(msgcon(`创建失败：${msg}`));
            } finally {
                this.createButtonLoading = false;
                this.onRefresh();
            }
        },

        // Refresh
        onRefresh() {
            this.loadGetCredential();
        },

        // Edit
        onEditCredential(val) {
            this.editForm = { ...val };
            this.editSubmitFlag = 1;
            this.editDialogVisible = true;
        },

        // Submit edit
        onSubmitEditCredential() {
            if (this.editSubmitFlag === 0) return;
            this.editSubmitFlag = 0;
            const data = {
                credential: {
                    description: this.editForm.description,
                },
            };
            this.loadEditCredential(this.editForm.id, data);
        },

        // Open create
        onOpenCreateCredential() {
            this.SaveCredential.showFullCode = false;
            this.createSubmitFlag = 1;
            this.createDialogVisible = true;
        },

        // Submit create
        onSubmitCreateCredential() {
            if (this.createSubmitFlag === 0) return;
            this.createSubmitFlag = 0;
            const data = {
                credential: { description: this.createForm.description },
            };
            this.loadCreateCredential(data);
        },

        // Toggle status
        onSwitchStatus(val) {
            this.$message.success(msgcon("正在处理，请稍后..."));
            const data = {
                credential: {
                    status: val.status === "active" ? "inactive" : "active",
                },
            };
            this.loadEditCredential(val.id, data);
        },

        // Delete credential
        onDeleteCredential(val) {
            this.deleteFrom = [val];
            this.deleteSubmitFlag = 1;
            this.deleteDialogVisible = true;
        },

        // Submit delete
        onSubmitDeleteCredential() {
            if (this.deleteSubmitFlag === 0) return;
            this.deleteSubmitFlag = 0;
            this.loadDeleteCredential(this.deleteFrom[0].id);
        },
    },
    created() {
        this.onRefresh();
    },
};
</script>

<style scoped lang="less">
.hint-message {
    background: #deecff;
    padding: 7px 16px;
    border-radius: 8px;
    margin-bottom: 10px;
}

.my_refresh {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.save-credential-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;

    .hint-message {
        flex: 1;
        margin-bottom: 0;
        margin-right: 10px;
    }
}

.codepre {
    box-sizing: border-box;
    white-space: pre-wrap;
    word-wrap: break-word;
    word-break: break-all;
    overflow: auto;
    font-family: "Menlo", "Monaco", "Consolas", "Courier New", monospace;
    font-size: 13px;
    padding: 1px;
    margin: 0;
    line-height: 1.2;
    color: #333333;
    border-radius: 4px;
    background-color: #f5f5f5;
}

.code-container {
    position: relative;
    max-height: 350px;
    overflow: auto;
    margin-top: 10px;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    padding: 10px;
    background-color: #f5f5f5;
}

.overlay {
    position: absolute;
    inset: 0;
    background: rgba(255, 255, 255, 0.85);
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    backdrop-filter: blur(3px);
    transition: opacity 0.5s ease;
    opacity: 1;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.5s;
}
.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.overlay-text {
    font-size: 16px;
    color: #1476ff;
    font-weight: bold;
    padding: 8px 16px;
    background: rgba(255, 255, 255, 0.7);
    border-radius: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
}

.access-text {
    font-family: "Consolas", Courier, monospace;
    font-size: 16px;
}

.icon {
    display: flex;
    align-items: center;
}
</style>
