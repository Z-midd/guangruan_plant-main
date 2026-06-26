package com.guangruan.plant.service;

import com.guangruan.plant.entity.LoginLog;
import com.guangruan.plant.entity.OperationLogEntity;

public interface LogService {

    /**
     * 记录登录日志
     */
    void saveLoginLog(LoginLog loginLog);

    /**
     * 记录操作日志
     */
    void saveOperationLog(OperationLogEntity operationLog);
}
