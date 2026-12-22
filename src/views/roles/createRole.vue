<template>
    <el-card class="box-card">
        <template #header>
            <div class="card-header">
                <div class="header-title">创建角色</div>
            </div>
        </template>
        <el-form :model="roleForm" :rules="fromRules" ref="role-from" style="max-width: 700px" label-width="auto">
            <el-form-item label="角色名称" prop="name" label-width="100px">
                <el-input v-model="roleForm.name" placeholder="请输入角色名称" />
            </el-form-item>
            <el-form-item label="描述" label-width="100px">
                <el-input v-model="roleForm.description" type="textarea" maxlength="128" show-word-limit placeholder="请输入角色描述" />
            </el-form-item>
        </el-form>
        <div class="end-container">
            <el-space>
                <el-button style="width: 120px" @click="onCountermand">取消</el-button>
                <el-button style="width: 120px" type="primary" :loading="submitLoading" @click="onCreateRoles">创建</el-button>
            </el-space>
        </div>
    </el-card>
</template>

<script>
import { withDelay } from "../../utils/common.js";
import { msg } from "../../utils/message.ts";
import { CreateRoles } from "../../api/index.js";
export default {
    name: "CreateRoleIndex",
    data() {
        return {
            roleForm: {
                name: "",
                description: "",
            },
            fromRules: {
                name: [
                    { required: true, message: "请输入角色名称", trigger: "blur" },
                    { min: 1, max: 64, message: "长度为1到64个字符", trigger: ["blur", "change"] },
                ],
            },
            // Submit protection
            submitLoading: false,
            submitFlag: 1, // 1=submittable, 0=submitting
        };
    },
    methods: {
        onCreateRoles() {
            if (this.submitFlag === 0) return;
            this.submitFlag = 0;
            this.$refs["role-from"].validate((valid) => {
                if (!valid) {
                    this.submitFlag = 1;
                    return;
                }
                let data = { role: this.roleForm };
                this.loadCreateRoles(data);
            });
        },
        onCountermand() {
            this.$router.push({ path: "/roles" });
        },
        loadCreateRoles: function (data) {
            this.submitLoading = true;
            withDelay(() => CreateRoles(data))
                .then(() => {
                    msg.success("创建角色成功");
                    this.onCountermand();
                })
                .catch((err) => {
                    msg.error(err?.message);
                })
                .finally(() => {
                    this.submitLoading = false;
                    this.submitFlag = 1;
                });
        },
    },
};
</script>

<style scoped lang="less">
.end-container {
    margin-left: 100px;
}
</style>
