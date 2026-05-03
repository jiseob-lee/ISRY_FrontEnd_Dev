/************************************************
 * @파일명 : DocDsptch.js
 * @프로그램명 :  
 * @작성자 : Park.Kyu.Young
 * @작성일자: 2022. 4. 25. 오전 10:15:34
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Kim.MyeongHee 2022-07-21
 * - 디자인 : Kim.MyeongHee 2022-07-81
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var offcsSgnngNo = "";
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        
        if (pbSuccess) {
            var hostApp = app.getHostAppInstance();
            
            app.lookup("dmSave").clear();
            util.Control.redraw(app, "grpData");
            
            if (hostApp.hasAppMethod("selectMdiItem")) {
                hostApp.callAppMethod("selectMdiItem", 1, true);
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
function onBodyLoad(e) {
    
    console.log("##### onBodyLoad");
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        if (pbSuccess) {
            
            var cmb1 = app.lookup("cmb1");
            cmb1.selectItem(0);
            cmb1.focus();
            
            var hostApp = app.getHostAppInstance();
            
            var dmUsrInfo = app.lookup("dmUsrInfo");
            var bplcAddr = (dmUsrInfo.getValue("BPLC_ZIP") == "null" ? dmUsrInfo.getValue("BPLC_ZIP") : "") + " " + (dmUsrInfo.getValue("BPLC_PST_ADDR") == "null" ? dmUsrInfo.getValue("BPLC_PST_ADDR") : "") + " " + (dmUsrInfo.getValue("BPLC_DADDR") == "null" ? dmUsrInfo.getValue("BPLC_DADDR") : "");
            dmUsrInfo.setValue("BPLC_ADDR", bplcAddr);
            
            //app.lookup("dmUsrInfo").setValue("RPRS_TELNO", "");
            
            var vcHtmlEdit = app.lookup("cmnHtmlEditor");
            
            //util.DataMap.setValue(app, "dmSave", "IOBX_SE_CD", "O");
            
            //var cmb1 = util.DataMap.getValue(app, "dmSave", "IOBX_SE_CD");
            //app.lookup("cmb1").value = cmb1;
            //app.lookup("cmb1").enabled = false;
            
            //app.lookup("grpData").redraw();
            
            //var dmUsrInfo = app.lookup("dmUsrInfo");
            
            var val = cmb1.value;
            
            var vsContent = "";
            util.DataMap.setValue(app, "dmSave", "DOC_INO_CN", vsContent);
            //    if (cmb1 == "") {
            //        util.DataMap.setValue(app, "dmSave", "IOBX_SE_CD", "B");
            //    }
            
            //console.log("##### INST_NO = " + util.DataMap.getValue(app, "dmUsrInfo", "INST_NO"));         
            //console.log("##### OFFCS_SGNNG_NO = " + util.DataMap.getValue(app, "dmUsrInfo", "OFFCS_SGNNG_NO"));
            
            app.lookup("grpDocDtl").redraw();
            
        }
        
        app.lookup("mse1").redraw();
    });
    
    //var paraCn = app.getAppProperty("PARA_CN");
    
    //console.log("paraCn", paraCn);
    
    //    if (paraCn == "onlyWorker") {
    //        //var grp5 = app.lookup("grp5");
    //        //grp5.getLayout().removeColumns([1]); //setColumnVisible(1, false);
    //        
    //        app.lookup("btnAddr3").visible = false;
    //        app.lookup("btnAddr2").value = "주소록";
    //        app.lookup("btnAddr2").addEventListener("click", onBtnAddr3Click);
    //        app.lookup("btnAddr2").removeEventListener("click", onBtnAddr2Click);
    //        
    //    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    var btnSave = e.control;
    var vcHtmlEdit = app.lookup("cmnHtmlEditor");
    var vcfld = app.lookup("cmnMultifileUpload");
    var dmSave = app.lookup("dmSave");
    var vsContent = vcHtmlEdit.getValue();
    var ttlNm = dmSave.getValue("INO_DOC_TTL_NM");
    
    console.log("내용 길이 : " + vsContent.length);
    
    if (1000 < ttlNm.length) {
        util.Msg.alert(app, "제목의 길이가 너무 깁니다.");
        return;
    }
    if (1 > vsContent.length) {
        util.Msg.alert(app, "내용 등록이 필요합니다");
        return;
    }
    if (12000 < vsContent.length) {
        util.Msg.alert(app, "내용의 길이가 너무 깁니다.");
        return;
    }
    
    //유효성 체크
    if (!util.validate(app, "grpDocDtl")) return;
    
    util.DataMap.setValue(app, "dmSave", "DOC_INO_CN", vsContent);
    
    // 직인 정보 여부 체크
    //console.log("##### 발송 INST_NO = " + util.DataMap.getValue(app, "dmSave", "INST_NO"));         
    //console.log("##### 발송  OFFCS_SGNNG_NO = " + util.DataMap.getValue(app, "dmSave", "OFFCS_SGNNG_NO"));
    offcsSgnngNo = util.DataMap.getValue(app, "dmSave", "OFFCS_SGNNG_NO");
    
    if (offcsSgnngNo == null || offcsSgnngNo == "") {
        
        util.Msg.confirm(app, "발송기관 정보에 직인정보가 없습니다.\n 발송하시겠습니까.", null, function() {
            vcfld.send(doSave);
        });
        
    } else {
        vcfld.send(doSave);
    }
    
    //유효성 체크
    //if (!util.validate(app, "grpDetail")) return;
    //TODO 변경된 파일처리 구조 개발후 적용 파일 및 데이터 저장
    //vcfld.send(doSave);
    //vcfld.send(doSave);
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    
    var hostApp = app.getHostAppInstance();
    
    app.lookup("dmSave").clear();
    
    console.log("##### 취소 INST_NO = " + util.DataMap.getValue(app, "dmSave", "INST_NO"));
    console.log("##### 취소  OFFCS_SGNNG_NO = " + util.DataMap.getValue(app, "dmSave", "OFFCS_SGNNG_NO"));
    
    util.DataMap.setValue(app, "dmSave", "IOBX_SE_CD", "O");
    app.lookup("cmb1").value = util.DataMap.getValue(app, "dmSave", "IOBX_SE_CD");
    
    util.Control.redraw(app, "grpData");
    
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);
    }
    
    // 초기화
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        if (pbSuccess) {
            var hostApp = app.getHostAppInstance();
            
            var dmUsrInfo = app.lookup("dmUsrInfo");
            var bplcAddr = (dmUsrInfo.getValue("BPLC_ZIP") == "null" ? dmUsrInfo.getValue("BPLC_ZIP") : "") + " " + (dmUsrInfo.getValue("BPLC_PST_ADDR") == "null" ? dmUsrInfo.getValue("BPLC_PST_ADDR") : "") + " " + (dmUsrInfo.getValue("BPLC_DADDR") == "null" ? dmUsrInfo.getValue("BPLC_DADDR") : "");
            dmUsrInfo.setValue("BPLC_ADDR", bplcAddr);
            
            app.lookup("grpDocDtl").redraw();
            
        }
    });
}

/*
 * "주소록" 버튼(btnAddr4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddrClick(e) {
    var btnAddr4 = e.control;
    var btnAddr3 = e.control;
    
    //util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerMulti", "종사자 복수 검색 팝업", 1300, 760, function(e) {
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/InstMulti", "수신기관검색", 1300, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            //var tmpArr = dialog.returnValue.split("|");
            /** @type cpr.data.DataSet */
            var returnValue = dialog.returnValue;
            
            var rtVal = returnValue.getRowDataRanged();
            console.log("returnValue.getRowDataRanged()", returnValue.getRowDataRanged());
            console.log("rtVal.length", rtVal.length);
            console.log("rtVal", rtVal[0]);
            //console.log("returnValue[0].USER_ID", returnValue[0].USER_ID);
            //console.log("rtVal[0].[USER_ID]", rtVal[0]["USER_ID"]);
            console.log("rtVal[0].[INST_NO]", rtVal[0]["INST_NO"]);
            console.log("rtVal[0].[INST_NM]", rtVal[0]["INST_NM"]);
            //var vsInfo = "";
            var selectedId = "";
            var selectedNm = "";
            var commaStr = "";
            
            for (var i = 0; i < rtVal.length; i++) {
                var tmpId = rtVal[i]["INST_NO"];
                var tmpNm = rtVal[i]["INST_NM"];
                
                if (i == rtVal.length - 1) {
                    commaStr = "";
                } else {
                    commaStr = ",  ";
                }
                selectedId += tmpId + ",";
                selectedNm += tmpNm + commaStr;
            }
            
            selectedId.slice(0, -1);
            app.lookup("dmSave").setValue("RCPTN_INST_NO", selectedId);
            console.log("selectedId = ", app.lookup("dmSave").getValue("RCPTN_INST_NO"));
            //app.lookup("ipbReceiver").value = selectedId;
            
            selectedNm.slice(0, -1);
            app.lookup("ipb1").value = selectedNm;
            
            //            for (var i = 0; i < rtVal.length; i++) {
            //                //var vsVal = rtVal[i]["USER_ID"];
            //                var vsVal = rtVal[i]["INST_NM"];
            //                vsInfo += vsVal + ",";
            //            }
            //            vsInfo.slice(0, -1);
            //            app.lookup("ipb1").value = vsInfo;
        }
    }, {
        "orgCode": ""
    });
}