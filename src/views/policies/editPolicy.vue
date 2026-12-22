<!-- EditPolicy.vue -->
<template>
    <el-card class="box-card" v-loading="loading">
        <template #header>
            <div class="card-header">
                <div class="header-title">编辑策略</div>
            </div>
        </template>
        <PolicyForm ref="policyForm" title="编辑策略" :initialData="editData" :showOperationButtons="true" />
        <div class="end-container end-width">
            <div style="margin-right: 20px">
                <el-space>
                    <el-button style="width: 120px" @click="onCancel">取消</el-button>
                    <el-button style="width: 120px" type="primary" @click="onUpdatePolicy" :loading="updateLoading"> 更新策略 </el-button>
                </el-space>
            </div>
        </div>
    </el-card>
</template>

<script>
import PolicyForm from "./PolicyBaseForm.vue";
import { msg } from "../../utils/message.ts";
import { withDelay } from "../../utils/common.js";
import { SelectPolicyInfo, EditPolicy, SelectService } from "../../api/index.js";

export default {
    components: { PolicyForm },
    name: "EditPolicyIndex",
    data() {
        return {
            editData: {
                name: "",
                description: "",
                statementList: null,
                service: "",
            },
            formData: null,
            updateLoading: false,
            // Submit protection
            updateSubmitFlag: 1, // 1=submittable, 0=submitting
            initData: {
                service: [],
            },
            policyId: "",
            // 页面加载 loading
            loading: true,
        };
    },

    async created() {
        this.loading = true;
        try {
            // 并行拉取服务列表和策略数据
            const policyId = this.$route.params.policyId;
            this.policyId = policyId;

            const [, res] = await Promise.all([this.initSvcData(), withDelay(() => SelectPolicyInfo({ pid: policyId }))]);
            const policy = res.payload?.policy;

            this.editData = {
                name: policy.name,
                description: policy.description,
                statementList: policy.permit?.Statement?.map((stmt) => ({
                    effect: stmt.Effect,
                    service: this.gainService(stmt),
                    actions: {
                        selected: stmt.Action || [],
                    },
                    plane: "A",
                    isOpen: true,
                    DisplayTips1: false,
                })),
            };
        } catch (err) {
            console.error("加载策略失败：", err);
        } finally {
            this.loading = false;
        }
    },
    methods: {
        /** 初始化服务数据 */
        async initSvcData() {
            try {
                const res = await SelectService();
                this.initData.service = res.payload?.items || [];
            } catch (err) {
                console.error("加载服务失败：", err);
            }
        },

        /** 匹配服务 ID */
        gainService(statement = {}) {
            const serviceList = this.initData.service || [];
            if (!statement || typeof statement !== "object" || !statement.Action) {
                return;
            }

            const name = statement.Action?.[0]?.split(":")[0] || "";

            if (name) {
                const srv = serviceList.find((s) => s.name && s.name.toLowerCase() === name.toLowerCase());
                if (srv) {
                    statement.service_id = srv.id;
                    return srv.id;
                }
            }
        },
        async onUpdatePolicy() {
            if (this.updateSubmitFlag === 0) return;
            this.updateSubmitFlag = 0;

            const isValid = await this.$refs.policyForm.validate();
            if (!isValid) {
                this.updateSubmitFlag = 1;
                return;
            }

            this.formData = this.$refs.policyForm.getFormData();
            this.updateLoading = true;
            try {
                const data = {
                    policy: {
                        name: this.formData.name,
                        description: this.formData.description,
                        permit: this.formData.permit,
                    },
                };
                await withDelay(() => EditPolicy({ policyId: this.policyId }, data));
                msg.success("更新成功");
                this.$router.push({ name: "policies" });
            } catch (err) {
                msg.error(err?.message);
            } finally {
                this.updateLoading = false;
                this.updateSubmitFlag = 1;
            }
        },
        onCancel() {
            this.$router.push({ name: "policies" });
        },
    },
};
</script>

<style scoped>
.end-container {
    margin-left: 100px;
}
</style>
