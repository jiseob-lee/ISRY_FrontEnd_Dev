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
var instIobxSeCd        = ""; // 로그인한 기관이 개인(B) 인지 사업(G) 인지 구분 
//=================================================================================
// [Function]
//================================================================================= 

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    var btnSave = e.control;
    var cmb1 = util.DataMap.getValue(app, "dmSave", "IOBX_SE_CD");
    
    var vcHtmlEdit = "";
    
    // B 게시판형식 O 공문형식 G 사업별형식
    if (cmb1 == "G") {
        vcHtmlEdit = app.lookup("cmnHtmlEditor2");
    } else if (cmb1 == "O") {
        vcHtmlEdit = app.lookup("cmnHtmlEditor1");
    } else {
        vcHtmlEdit = app.lookup("cmnHtmlEditor");
    }
    
    var vcfld = app.lookup("cmnMultifileupload");
    
    var vsContent = vcHtmlEdit.getValue();
    
    if (cmb1 == "") {
        util.DataMap.setValue(app, "dmSave", "IOBX_SE_CD", "B");
    }
    
    var dmSave = app.lookup("dmSave");
    
    var ttlNm = dmSave.getValue("INO_DOC_TTL_NM");
    
    if (1000 < ttlNm.length) {
        util.Msg.alert(app, "제목의 길이가 너무 깁니다.");
        return;
    }
    
    if (1 > vsContent.length) {
        util.Msg.alert(app, "내용 등록이 필요합니다");
        return;
    }
    
    //if (2000 < vsContent.length) {
        //util.Msg.alert(app, "내용의 길이가 너무 깁니다.");
        //return;
    //}
    
    // B 게시판형식 O 공문형식 G 사업별형식
    if (cmb1 == "G") {
        vcfld = app.lookup("cmnMultifileupload2");
        //유효성 체크
        if (!util.validate(app, "grpDocDtl")) return;
    
    } else if (cmb1 == "O") {
        vcfld = app.lookup("cmnMultifileUpload1");
        //유효성 체크
        if (!util.validate(app, "grpDocDtl3")) return;
    } else {
        vcfld = app.lookup("cmnMultifileupload");
        //유효성 체크
        if (!util.validate(app, "grpDocDtl2")) return;
    }
    
    util.DataMap.setValue(app, "dmSave", "DOC_INO_CN", vsContent);
    
    //유효성 체크
    //if (!util.validate(app, "grpDetail")) return;
    //TODO 변경된 파일처리 구조 개발후 적용 파일 및 데이터 저장
    //vcfld.send(doSave);
    vcfld.send(doSave);
    
}

function fileUploadReturn() {
    
    var vcfld = app.lookup("cmnMultifileupload");
    
    util.DataMap.setValue(app, "dmSave", "ATFINO", vcfld.atfino);
    
    return vcfld.atfino;
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    var cmb1 = util.DataMap.getValue(app, "dmSave", "IOBX_SE_CD");
    
    if ("" == app.lookup("ipbTitle2").value) {
        util.Msg.alert(app, "제목을 입력해주세요.");
        return;
    }
    
    // B 게시판형식 O 공문형식 G 사업별형식
    if (cmb1 == "G") {
        var vcfld = app.lookup("cmnMultifileupload2");
    } else if (cmb1 == "B") {
        var vcfld = app.lookup("cmnMultifileupload");
    } else {
        var vcfld = app.lookup("cmnMultifileUpload1");
    }
    var dmSave = app.lookup("dmSave");
    
    util.DataMap.setValue(app, "dmSave", "ATFINO", vcfld.atfino);
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        
        if (pbSuccess) {
            var hostApp = app.getHostAppInstance();
            
            if (hostApp.hasAppMethod("doList")) {
                hostApp.callAppMethod("doList", "save");
                util.Control.redraw(app, "grpData");
            }
            
            if (hostApp.hasAppMethod("selectMdiItem")) {
                hostApp.callAppMethod("selectMdiItem", 1);
            }
            //파일 초기화
            vcfld.atfino = null;
            app.lookup("dmSave").clear();
            
        }
    });
    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    
    var hostApp = app.getHostAppInstance();
    
    app.lookup("dmSave").clear();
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
            
            app.lookup("grpDocDtl3").redraw();
            
        }
    });
}

/*
 * "주소록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb1 = e.control;
    console.log("##### onCmb1SelectionChange");
    // cmb1.value 를 통해 현재 선택 되어있는 탭의 값을 가져올 수 있다. 
    var val = cmb1.value;
    var dmUsrInfo = app.lookup("dmUsrInfo");
    
    app.lookup("dmSave").reset();
    util.DataMap.setValue(app, "dmSave", "IOBX_SE_CD", cmb1.value);
    
    
    var vcHtmlEdit = "";
    
    
    if (val == "B") { // 게시판 형식
        vcHtmlEdit = app.lookup("cmnHtmlEditor");
        util.Tab.setSelectedTabItemById(app, "tab1", 1);
        
    } else if (val == "O") { // 공문형식
        util.Tab.setSelectedTabItemById(app, "tab1", 2);
        if (dmUsrInfo.getValue("EXIST_YN") == "N") {
            util.Msg.alert(app, "수발신 기관정보를 먼저 등록 해주세요.");
        }
    } else if (val == "G") { // 사업별형식
        vcHtmlEdit  = app.lookup("cmnHtmlEditor2");
        util.Tab.setSelectedTabItemById(app, "tab1", 3);
    }
    
    vcHtmlEdit.setValue("");
    util.DataMap.setValue(app, "dmSave", "DOC_INO_CN", "");
    
}

/*
 * "주소록" 버튼(btnAddr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddrClick(e) {
    var btn1 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerMulti", "수신자 검색", 1300, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            //var tmpArr = dialog.returnValue.split("|");
            /** @type cpr.data.DataSet */
            var returnValue = dialog.returnValue;
            
            var rtVal = returnValue.getRowDataRanged();
            console.log("rtVal.length", rtVal.length);
            console.log("rtVal", rtVal[0]);
            //console.log("returnValue[0].USER_ID", returnValue[0].USER_ID);
            console.log("rtVal[0].[USER_ID]", rtVal[0]["USER_ID"]);
            var selectedId = "";
            var selectedNm = "";
            var selectedInstNo = "";
            var commaStr = "";
            for (var i = 0; i < rtVal.length; i++) {
                var tmpId = rtVal[i]["USER_ID"];
                var tmpNm = rtVal[i]["FLNM_MASKING"];
                var tmpInstNo = rtVal[i]["INST_NO"];
                
                if(i == rtVal.length - 1){
                    commaStr = "";
                }else{
                    commaStr = ",  ";
                }
                selectedId += tmpId + ",";
                selectedNm += tmpNm + commaStr;
                selectedInstNo += tmpInstNo + ",";
            }
            
            selectedId.slice(0, -1);
            app.lookup("dmSave").setValue("RCVR_ID", selectedId);
            console.log("selectedId = ", app.lookup("dmSave").getValue("RCVR_ID"));
            //app.lookup("ipbReceiver").value = selectedId;
            
            
            selectedInstNo.slice(0, -1);
            app.lookup("dmSave").setValue("INST_NO", selectedInstNo);
            console.log("selectedInstNo = ", app.lookup("dmSave").getValue("INST_NO"));
            
            selectedNm.slice(0, -1);
            app.lookup("ipbReceiver").value = selectedNm;
            //            var txa3 = app.lookup("ipbReceiver");
            //            console.log(returnValue["USER_ID"]);
            //            txa3.value = JSON.stringify(returnValue.getRowDataRanged());
            //            console.log(txa3.value);
            //console.log("datas", returnValue.getRowDataRanged());
        }
    }, {
        "orgCode": ""
    });
    
    //    util.Dialog.open(app, "app/itgcms/wrksupt/docsr/DocRcvrDsgn", "주소록", 940, 760, function(/*cpr.events.CUIEvent*/ e){
    //    util.Dialog.open(app, "app/itgcms/wrksupt/docsr/DocRcvrUsrPopup", "주소록", 940, 760, function(/*cpr.events.CUIEvent*/ e){
    //    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerMulti", "주소록", 940, 760, function(/*cpr.events.CUIEvent*/ e){
    //        
    //        /**@type cpr.controls.Dialog*/
    //        var dialog = e.control;
    //        var returnVal = dialog.returnValue;
    //        /**@type cpr.controls.Dialog*/
    //        var dialog = e.control;
    //        var returnVal = dialog.returnValue;
    //        
    //        var txa3 = app.lookup("txa3");
    //        txa3.value = JSON.stringify(returnValue.getRowDataRanged());
    //        
    //        console.log(txa3.value);
    ////        if (dialog.returnValue != null && dialog.returnValue.indexOf("|") > -1) {
    ////            var tmpArr = dialog.returnValue.split("^");
    ////            var vsInfo = "";
    ////            for (var i=0; i < tmpArr.length; i++) {
    ////                
    ////                var datas = tmpArr[i].split("|");
    ////                var USER_ID = datas[0];
    ////                var FLNM = datas[1];
    ////                var SXDC_SE_CD = datas[2];
    ////                var MBL_TELNO = datas[3];
    ////                var EML_ADDR = datas[4];
    ////                var MSNGR_ID = datas[5];
    ////                var UNT_SYSTEM = datas[6];
    ////                var INST_NM = datas[7];
    ////                var MEMBER_TYPE = datas[8];
    ////                var MEMBER_NO = datas[9];
    ////                
    ////                console.log(USER_ID);
    ////                var vsVal = USER_ID;
    ////                vsInfo += vsVal + ",";
    ////            }
    ////            vsInfo.slice(0,-1);
    ////            app.lookup("ipbReceiver").value = vsInfo;
    //        //}
    //    });
}

/*
 * "주소록" 버튼(btnAddr2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddr2Click(e) {
    var btnAddr2 = e.control;
    
    //    util.Dialog.open(app, "app/itgcms/wrksupt/docsr/DocRcvrDsgn", "주소록", 940, 760, function(/*cpr.events.CUIEvent*/ e){
    util.Dialog.open(app, "app/itgcms/wrksupt/docsr/DocBizUsrPopup", "사업별 수신자 검색", 1300, 760, function( /*cpr.events.CUIEvent*/ e) {
        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnVal = dialog.returnValue;
        
        if (dialog.returnValue != null && dialog.returnValue.indexOf("|") > -1) {
            var tmpArr = dialog.returnValue.split("^");
            //var vsInfo = "";
            var selectedId = "";
            var selectedNm = "";
            var selectedInstNo = "";
            var commaStr = "";
            for (var i = 0; i < tmpArr.length; i++) {
                
                var datas = tmpArr[i].split("|");
                var USER_ID = datas[0];
                var FLNM = datas[1];
                var INST_NO = datas[2];
                
                //var INST_NO = datas[2];
//                var SXDC_SE_CD = datas[2];
//                var MBL_TELNO = datas[3];
//                var EML_ADDR = datas[4];
//                var MSNGR_ID = datas[5];
//                var UNT_SYSTEM = datas[6];
//                var INST_NM = datas[7];
//                var MEMBER_TYPE = datas[8];
//                var MEMBER_NO = datas[9];
                
                console.log(USER_ID);
//                var vsVal = USER_ID;
//                vsInfo += vsVal + ",";

                var tmpId = USER_ID;
                var tmpNm = FLNM;
                var tmpInstNo = INST_NO;
                
                if(i == tmpArr.length - 1){
                    commaStr = "";
                }else{
                    commaStr = ",  ";
                }
                selectedId += tmpId + ",";
                selectedInstNo += tmpInstNo + ",";
                selectedNm += tmpNm + commaStr;
                        
            
            }
            
            selectedId.slice(0, -1);
            app.lookup("dmSave").setValue("RCVR_ID", selectedId);
            app.lookup("dmSave").setValue("INST_NO", selectedInstNo);
            console.log("selectedId = ", app.lookup("dmSave").getValue("RCVR_ID"));
            console.log("selectedInstNo = ", app.lookup("dmSave").getValue("INST_NO"));
            //app.lookup("ipbReceiver").value = selectedId;
            
            selectedNm.slice(0, -1);
            app.lookup("ipbReceiver2").value = selectedNm;
                            
                            
//            vsInfo.slice(0, -1);
//            app.lookup("ipbReceiver").value = vsInfo;
//            app.lookup("ipbReceiver2").value = vsInfo;
        }
    });
}

/*
 * "주소록" 버튼(btnAddr3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddr3Click(e) {
    var btnAddr3 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerMulti", "종사자 복수 검색 팝업", 1300, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            //var tmpArr = dialog.returnValue.split("|");
            /** @type cpr.data.DataSet */
            var returnValue = dialog.returnValue;
            
            var rtVal = returnValue.getRowDataRanged();
            console.log("rtVal.length", rtVal.length);
            console.log("rtVal", rtVal[0]);
            //console.log("returnValue[0].USER_ID", returnValue[0].USER_ID);
            console.log("rtVal[0].[USER_ID]", rtVal[0]["USER_ID"]);
            var vsInfo = "";
            for (var i = 0; i < rtVal.length; i++) {
                var vsVal = rtVal[i]["USER_ID"];
                vsInfo += vsVal + ",";
            }
            vsInfo.slice(0, -1);
            app.lookup("ipbReceiver2").value = vsInfo;
        }
    }, {
        "orgCode": ""
    });
}

/*
 * "주소록" 버튼(btnAddr4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddr4Click(e) {
    var btnAddr4 = e.control;
    var btnAddr3 = e.control;
    
    //util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerMulti", "종사자 복수 검색 팝업", 1300, 760, function(e) {
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/InstMulti", "기관 복수 검색 팝업", 1300, 760, function(e) {
        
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
            console.log("rtVal[0].[USER_ID]", rtVal[0]["USER_ID"]);
            var vsInfo = "";
            for (var i = 0; i < rtVal.length; i++) {
                var vsVal = rtVal[i]["USER_ID"];
                vsInfo += vsVal + ",";
            }
            vsInfo.slice(0, -1);
            app.lookup("ipb1").value = vsInfo;
        }
    }, {
        "orgCode": ""
    });
}


function chkInstIobxSeCd(){
    
    var voDsMap = app.lookup("dmSave");
    
    if(instIobxSeCd == "G"){
        // 로그인한기관이 사업관련 기관이면 select box 모두 활성
        voDsMap.setValue( "IOBX_SE_CD",      ""); // 문서수발신과 내부메일 로직 분리 구분 값 // 내부메일 메뉴 용 B(개인), G(사업) 2가지 UI 에서 전체인 경우 "", 개인:B, 사업:G 으로 넘겨 구분함.
        app.lookup("cmb1").enabled = true;
        //app.lookup("cmbSearch2").readOnly = false;
    }else if(instIobxSeCd == "B"){
        voDsMap.setValue( "IOBX_SE_CD",      "B"); // 문서수발신과 내부메일 로직 분리 구분 값 // 내부메일 메뉴 용 B(개인), G(사업) 2가지 UI 에서 전체인 경우 "", 개인:B, 사업:G 으로 넘겨 구분함.
        app.lookup("cmb1").enabled = false;
        //app.lookup("cmbSearch2").readOnly = true;
    }
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    
    // 첨부파일 초기화
    var cmnMultifileupload = app.lookup("cmnMultifileupload");
    cmnMultifileupload.removeAllFiles();
    cmnMultifileupload.atfino = "";
    
    var cmnMultifileUpload1 = app.lookup("cmnMultifileUpload1");
    cmnMultifileUpload1.removeAllFiles();
    cmnMultifileUpload1.atfino = "";
    
    var cmnMultifileupload2 = app.lookup("cmnMultifileupload2");
    cmnMultifileupload2.removeAllFiles();
    cmnMultifileupload2.atfino = "";
    
    //alert(app.lookup("dmSave").getValue("ATFINO"));
    app.lookup("dmSave").setValue("ATFINO", null);
    console.log("##### onBodyLoad");
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        if (pbSuccess) {
            
            var cmb1 = app.lookup("cmb1");
            cmb1.selectItem(0);
            cmb1.focus();
        
            console.log("##### onBodyLoad Success");
            
            var hostApp = app.getHostAppInstance();
            
            var dmUsrInfo = app.lookup("dmUsrInfo");
            var bplcAddr = (dmUsrInfo.getValue("BPLC_ZIP") == "null" ? dmUsrInfo.getValue("BPLC_ZIP") : "") + " " + (dmUsrInfo.getValue("BPLC_PST_ADDR") == "null" ? dmUsrInfo.getValue("BPLC_PST_ADDR") : "") + " " + (dmUsrInfo.getValue("BPLC_DADDR") == "null" ? dmUsrInfo.getValue("BPLC_DADDR") : "");
            dmUsrInfo.setValue("BPLC_ADDR", bplcAddr);
            
           
            
          
                  //app.lookup("dmUsrInfo").setValue("RPRS_TELNO", "");
         
            
            var vcHtmlEdit = "";
    //var cmb1 = util.DataMap.getValue(app, "dmSave", "IOBX_SE_CD");
    var val = cmb1.value;
    
//    if (cmb1 == "") {
//        util.DataMap.setValue(app, "dmSave", "IOBX_SE_CD", "B");
//    }
    // B 게시판형식 O 공문형식 G 사업별형식
    if (val == "G") {
        vcHtmlEdit = app.lookup("cmnHtmlEditor2");
    } else if (val == "O") {
        vcHtmlEdit = app.lookup("cmnHtmlEditor1");
    } else {
        vcHtmlEdit = app.lookup("cmnHtmlEditor");
    }
    
    var vsContent = "";
    util.DataMap.setValue(app, "dmSave", "DOC_INO_CN", vsContent);
    
    
            app.lookup("grpDocDtl3").redraw();
            
        }app.lookup("mse1").redraw();
    });
    
    var paraCn = app.getAppProperty("PARA_CN");
    //instIobxSeCd = app.getAppProperty("INST_IOBX_SE_CD");
    //chkInstIobxSeCd();
    //console.log("##### instIobxSeCd", instIobxSeCd);
    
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