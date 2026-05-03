/************************************************
 * @파일명 : srvySndngList.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2022. 10. 28. 오전 9:55:11
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sysDt = "";
var date = "";
var time = "";
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    app.lookup("grpData").redraw();
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 서버시간 가져 오기
 */
function doSysDt() {
    
    // 예약시간 중복 체크 서브미션 호출
    util.Submit.send(app, "subSysDt", function(pbSuccess) {
        if (pbSuccess) {
            sysDt = app.lookup("dmSysDt").getValue("SYS_DT");
            var arr = ValueUtil.split(sysDt, ' ');
            date = arr[0];
            time = arr[1];
        }
    });
}

/**
 * 
 * 설문지 발송
 */
function doUpdateQustnb(psStatus) {
    
    var dsList = app.lookup("dsList");
    var dsList2 = app.lookup("dsList2");
    var dmSrvy = app.lookup("dmSrvy");
    var rdb1 = app.lookup("rdb1");
    
    if (app.lookup("grdList").getCheckRowIndices().length == 0) {
        util.Msg.alert(app, "문자 수신 대상자가 없습니다.", function() {});
        
    } else {
        //설문지발송 서브미션 호출
        util.Submit.send(app, "subUpdateQustnb", function(pbSuccess) {
            
            if (pbSuccess) {
                if (rdb1.value == "Y") {
                    util.Msg.alert(app, "INF-M000", "휴대폰번호가 없는 대상자를 제외하고 발송되었습니다.", function() {});
                }
            }
            
        });
    }
}

function doUpdateQustnb2(psStatus) {
    
    var dsList = app.lookup("dsList");
    var dmSrvy = app.lookup("dmSrvy");
    var rdb1 = app.lookup("rdb1");
    
    //설문지발송 서브미션 호출
    util.Submit.send(app, "subUpdateQustnb2", function(pbSuccess) {
        
        if (pbSuccess) {
            if (rdb1.value == "N") {
                util.Msg.alert(app, "INF-M000", "발송되었습니다.", function() {});
            }
        }
        
    });
}

/**
 * 발송 전 유효성 체크
 */
function validateSrvy() {
    
    var grdList = app.lookup("grdList");
    var rdb1 = app.lookup("rdb1"); //번호입력발송여부
    var rdb2 = app.lookup("rdb2"); //설문예약발송여부
    var dmSrvy = app.lookup("dmSrvy");
    var dti1 = app.lookup("dti1");
    var dti2 = app.lookup("dti2");
    
    //번호입력 발송여부 체크
    if (!util.validate(app, "rdb1")) return false;
    
    //번호입력 발송여부 (Y : 목록선택 / N : 번호직접입력)
    if (rdb1.value == "N") {
        for (var idx = 0; idx < grdList.getRowCount(); idx++) {
            grdList.setCheckRowIndex(idx, false);
        }
        
        //설문응답자 체크
        if (!util.validate(app, "ipb4")) return false;
        //설문수신번호 체크
        if (!util.validate(app, "mse1")) return false;
        
    }
    
    //설문지 종류 체크
    if (!util.validate(app, "cmb5")) return false;
    //설문시기 체크
    if (!util.validate(app, "cmb7")) return false;
    //설문발송 예약여부 체크
    if (!util.validate(app, "rdb2")) return false;
    
    //설문발송 예약여부 (Y : 예 / N : 아니오)
    if (rdb2.value == "Y") {
        
        //발송예약일 체크
        if (!util.validate(app, "dti1")) return false;
        
        //발송예약시간 체크
        if (!util.validate(app, "dti2")) return false;
        
        if (dti1.value || dti2.value) {
            var serverTime = date + time;
            var inputTime = dmSrvy.getValue("RSVT_MMDD") + dmSrvy.getValue("RSVT_HHSS");
            
            if (Number(serverTime) + 5 > Number(inputTime)) {
                util.Msg.alert(app, "현재 시간보다 최소 5분 이후로 예약 발송이 가능합니다.");
                return false;
            }
        }
    }
    
    //문자내용 체크
    if (!util.validate(app, "ipb6")) return false;
    
    if (rdb1.value == "Y") {
        if (grdList.getCheckRowIndices().length == 0) {
            util.Msg.alert(app, "설문 발송 대상자를 선택해주세요.");
            return false;
        }
    }
    
    doSrvyTmpEra();
}

/**
 * 설문발송을 위한 데이터 세팅
 */
function qustnbSndngParamInfo() {
    
    var selectTrpr = app.lookup("grdList").getCheckRowIndices(); //체크한 대상자들
    var cmb5 = app.lookup("cmb5");
    var cmb7 = app.lookup("cmb7");
    var rdb1 = app.lookup("rdb1"); //번호입력발송여부
    var dmSrvy = app.lookup("dmSrvy");
    var dsList = app.lookup("dsList");
    var dsList2 = app.lookup("dsList2");
    var grdList = app.lookup("grdList");
    
    //번호입력 발송여부( Y : 목록선택 / N : 번호직접입력)
    if (rdb1.value == "Y") {
        for (var idx = 0; idx < grdList.getRowCount(); idx++) {
            dsList.setValue(idx, "QUSTNB_TMPT_MNG_NO", dmSrvy.getValue("QUSTNB_TMPT_MNG_NO")); // 설문지템플릿관리번호
            dsList.setValue(idx, "RCPTN_MBL_TELNO", dsList.getValue(idx, "RSPDNT_RCPTN")); //수신휴대번호
            dsList.setValue(idx, "RCPTN_TRPR", dsList.getValue(idx, "RSPDNT")); //수신자명
            dsList.setValue(idx, "SRVY_RCPTN_MTHD_SE_CD", "null");
            
            for(var idx2 = 0; idx2 < selectTrpr.length; idx2++){
            	if(selectTrpr[idx2] == idx){
            	   dsList.setValue(idx, "SRVY_RCPTN_MTHD_SE_CD", "3");
            	}
            }
                
            if (grdList.isCheckedRow(idx)) {
                if (!dsList.getValue(idx, "RCPTN_MBL_TELNO")) {
                    dsList.setValue(idx, "SRVY_RCPTN_MTHD_SE_CD", "null"); // null : 수신휴대폰번호없음
                }
               
            }
            
            if (dsList.getValue(idx, "SRVY_RCPTN_MTHD_SE_CD") == "null") {
                //                dsList.deleteRow(idx);
                grdList.setCheckRowIndex(idx, false);
            }
        }
        
        //        doUpdateQustnb();
        
    } else if (rdb1.value == "N") {
        
        if (dsList2.getRowCount() == 0) {
            dsList2.addRow();
        }
        
        dsList2.setValue(0, "QUSTNB_TMPT_MNG_NO", dmSrvy.getValue("QUSTNB_TMPT_MNG_NO")); //설문지템플릿관리번호
        dsList2.setValue(0, "RCPTN_MBL_TELNO", dmSrvy.getValue("SRVY_RSPNS_RCPTN_MBL_TELNO_ENCPT")); //수신휴대번호
        dsList2.setValue(0, "RCPTN_TRPR", dmSrvy.getValue("SRVY_RSPDNT_NM_ENCPT")); //수신자명
        dsList2.setValue(0, "SRVY_RCPTN_MTHD_SE_CD", "3"); //설문수신방법
        
        //        doUpdateQustnb2();
    }
}

/**
 * 설문지템플릿관리번호 조회(설문지종류, 설문시기)
 */
function doSrvyTmpEra() {
    var dmAddtng = app.lookup("dmAddtng");
    var dmSrvy = app.lookup("dmSrvy");
    var cmb5 = app.lookup("cmb5");
    var cmb7 = app.lookup("cmb7");
    
    //설문지 템플릿 조회를 위한 설문지종류, 설문시기 코드
    dmAddtng.setValue("CMB_VALUE", app.lookup("cmb5").value);
    
    util.Submit.send(app, "subSelectAddtng", function(pbSuccess) {
        if (pbSuccess) {
            if (cmb7.value == "01") {
                //사전 설문지
                dmSrvy.setValue("QUSTNB_TMPT_MNG_NO", dmAddtng.getValue("ADDTNG_MNG_VALUE1"));
                
            } else {
                //사후 설문지
                dmSrvy.setValue("QUSTNB_TMPT_MNG_NO", dmAddtng.getValue("ADDTNG_MNG_VALUE2"));
            }
            
            doCreateQustnb();
        }
    });
}

/**
 * 설문지 사용여부 체크
 */
function doCreateQustnb() {
    
    var rdb1 = app.lookup("rdb1");
    var dsList = app.lookup("dsList");
    
    qustnbSndngParamInfo();
    
    util.Submit.send(app, "subCreateQustnb", function(pbSuccess) {
        if (pbSuccess) {
            
            var subCreateQustnb = app.lookup("subCreateQustnb");
            var qustnbTmptUseYn = subCreateQustnb.getMetadata("USE_YN");
            var msg = "";
            
            if (qustnbTmptUseYn == "N") {
                util.Msg.alert(app, "해당 설문지가 사용중지 상태 입니다.\n관리자에게 문의해주세요.");
                return false;
            } else if (qustnbTmptUseYn == "X") {
                util.Msg.alert(app, "해당 설문지가 사용중지 상태 입니다.\n관리자에게 문의해주세요.");
                return false;
            } else {
                //설문지사용가능
                if (rdb1.value == "Y") {
                    
                    if (app.lookup("grdList").getCheckRowIndices().length == 0) {
                        util.Msg.alert(app, "문자 수신 대상자가 없습니다.", function() {});
                    }
                    
                    if (rdb1.value == "Y") {
                        for (var idx = 0; idx < dsList.getRowCount(); idx++) {
                            if (dsList.getValue(idx, "RSPDNT_RCPTN") == null) {
                                msg = "NULLRSPDNT";
                            }
                        }
                        if (msg == "NULLRSPDNT") {
                            util.Msg.alert(app, "INF-M000", "휴대폰번호가 없는 대상자를 제외하고 발송되었습니다.", function() {});
                        } else {
                            util.Msg.alert(app, "INF-M000", "발송되었습니다.", function() {});
                        }
                        
                    }
                    
                } else if (rdb1.value == "N") {
                    util.Msg.alert(app, "INF-M000", "발송되었습니다.", function() {});
                }
                
            }
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            if (app.lookup("dsInstCmb").getRowCount() == 1) {
                var altmntGroupLclasSeCd = app.lookup("dsSrvcExcnBizCmb").getValue(0, "ALTMNT_GROUP_LCLAS_SE_CD");
                app.lookup("dsAltmntGroupSclasSeCd").setFilter("UP_CMMNS_CD_VALUE == '" + altmntGroupLclasSeCd + "'");
            }
            
            onComBtnSearch1Clear(e);
        }
        
    });
    
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e) {
    var comBtnSearch1 = e.control;
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb1ItemClick(e) {
    var rdb1 = e.control;
    var ipb4 = app.lookup("ipb4");
    var mse1 = app.lookup("mse1");
    var cmb6 = app.lookup("cmb6");
    var grdList = app.lookup("grdList");
    
    if (rdb1.value == "Y") {
        ipb4.enabled = false;
        ipb4.value = "";
        mse1.enabled = false;
        mse1.value = "";
        grdList.setCheckColumnEnabledForAllRows(true);
        
        doList();
        
    } else {
        ipb4.enabled = true;
        mse1.enabled = true;
        for (var idx = 0; idx < grdList.getRowCount(); idx++) {
            grdList.setCheckRowIndex(idx, false);
        }
        grdList.setCheckColumnEnabledForAllRows(false);
        
    }
    
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb2ItemClick(e) {
    var rdb2 = e.control;
    var dti1 = app.lookup("dti1");
    var dti2 = app.lookup("dti2");
    
    if (rdb2.value == "N") {
        dti1.enabled = false;
        dti1.value = "";
        dti2.enabled = false;
        dti2.value = "";
    } else {
        dti1.enabled = true;
        dti2.enabled = true;
    }
    
}

/*
 * "발송" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) {
    var btn3 = e.control;
    util.DataMap.setValue(app, "dmSrvy", "REUS_YN", "N"); //설문지관리번호 재사용여부
    
    doSysDt();
    validateSrvy();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e) {
    
    util.DataMap.reset(app, "dmSearch");
    
    var cmbBizYr = app.lookup("cmb1");
    if (!ValueUtil.isNull(cmbBizYr.getItemByValue(moment().year())))
        cmbBizYr.selectItemByValue(moment().year());
    if (app.lookup("cmb2").getItemCount() == 2)
        app.lookup("cmb2").selectItem(1);
    if (app.lookup("cmb6").getItemCount() == 2)
        app.lookup("cmb6").selectItem(1);
    
    app.lookup("grpSearch").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb3 = app.lookup("cmb3");
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.getItemByValue(cmb3.value))
        cmb3.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb3 = app.lookup("cmb3");
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.getItemByValue(cmb3.value))
        cmb3.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e) {
    var cmb5 = e.control;
    var cmb7 = app.lookup("cmb7");
    
    if (cmb7.getItemCount() == 2)
        cmb7.selectItem(1);
    else if (!cmb7.getItemByValue(cmb7.value))
        cmb7.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e) {
    var cmb3 = e.control;
    var cmb4 = app.lookup("cmb4");
    var voDsSrvcExcnBizCmb = app.lookup("dsSrvcExcnBizCmb");
    
    if (cmb4.getItemCount() == 2)
        cmb4.selectItem(1);
    else if (!cmb4.getItemByValue(cmb4.value))
        cmb4.selectItem(0);
    
    app.lookup("cmb1").selectItemByValue(voDsSrvcExcnBizCmb.getValue(cmb3.getSelectedDataSetIndices(), "BIZ_YR"), false);
    app.lookup("cmb2").selectItemByValue(voDsSrvcExcnBizCmb.getValue(cmb3.getSelectedDataSetIndices(), "INST_NO"), false);
}