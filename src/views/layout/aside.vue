<template>
    <el-aside>
        <p style="text-align: center">身份认证中心</p>
        <el-menu :default-active="activePath" unique-opened router>
            <el-menu-item index="/users">
                <el-icon><User /></el-icon>
                <template #title><span>用户管理</span></template>
            </el-menu-item>
            <el-menu-item index="/roles">
                <el-icon><Connection /></el-icon>
                <template #title><span>角色管理</span></template>
            </el-menu-item>
            <el-menu-item index="/policies">
                <el-icon><Operation /></el-icon>
                <template #title><span>策略管理</span></template>
            </el-menu-item>
            <el-menu-item index="/options">
                <el-icon><Setting /></el-icon>
                <template #title><span>配置管理</span></template>
            </el-menu-item>
        </el-menu>
    </el-aside>
</template>

<script>
import { User, Connection, Operation, Setting } from "@element-plus/icons-vue";
export default {
    name: "AppAside",
    components: { User, Connection, Operation, Setting },
    computed: {
        activePath() {
            return this.$route.meta.am || this.$route.path;
        },
    },
};
</script>

<style scoped lang="less">
.el-aside {
    background-color: #ffffff;
    .el-menu {
        border-right: none;
    }
    width: auto;
}
</style>
