/************************************************
 * @파일명 : DocDetail.js
 * @프로그램명 :  
 * @작성자 : Park.Kyu.Young
 * @작성일자: 2022. 4. 26. 오전 10:27:34
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : Kim.MyeongHee 2022-07-21
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {
    
    util.DataMap.setValue(app, "dmDocDtl", "ATFINO", "");
    var row = e.newValue;
    
    var OFFCS_SGNNG_ATFINO = row.OFFCS_SGNNG_ATFINO; // 직인서명첨부파일번호
    var OFFCS_SGNNG_ATCMFL_MNG_NO = row.OFFCS_SGNNG_ATCMFL_MNG_NO; // 직인서명첨부파일관리번호
    
    var TASKWK_SYS_SE_CD = row.TASKWK_SYS_SE_CD;
    var DSPTCH_INST_NM = row.DSPTCH_INST_NM;
    var DSPTCH_INST_NO = row.DSPTCH_INST_NO;
    var SNDPTY_NM = row.SNDPTY_NM;
    var RCVR_NM_ENCPT = row.RCVR_NM_ENCPT;
    
    var INO_DOC_ESNTAL_NO = row.INO_DOC_ESNTAL_NO;
    var TASKWK_SYS_SE_CD = row.TASKWK_SYS_SE_CD;
    var INO_DOC_TTL_NM = row.INO_DOC_TTL_NM;
    var DOC_INO_CN = row.DOC_INO_CN;
    var SNDPTY_ID = row.SNDPTY_ID;
    var SNDNG_DT = row.SNDNG_DT;
    var RCVR_ID = row.RCVR_ID;
    var PRSL_DT = row.PRSL_DT;
    var IOBX_SE_CD = row.IOBX_SE_CD;
    var DEL_YN = row.DEL_YN;
    var TASKWK_SYS_SE_CD = row.TASKWK_SYS_SE_CD;
    var ATFINO = row.ATFINO;
    
    if (SNDPTY_ID == null) return false;
    
    var RCVR_NM_ENCPT = row.RCVR_NM_ENCPT;
    var THRGH_NM = row.THRGH_NM;
    var APPA_NM = row.APPA_NM;
    var SPPRTR_NM_ENCPT = row.SPPRTR_NM_ENCPT;
    var ENFC_NM = row.ENFC_NM;
    var RCPT_NM = row.RCPT_NM;
    var RLS_YN = row.RLS_YN;
    var RLS_YN_NM = "비공개";
    if (RLS_YN == "Y") {
        RLS_YN_NM = "공개";
    } else {
        RLS_YN_NM = "비공개";
    }
    
    if (IOBX_SE_CD == "O") {
        var cmnMultifileupload = app.lookup("cmnMultifileupload3");
    } else {
        var cmnMultifileupload = app.lookup("cmnMultifileupload");
    }
    
    if (ATFINO != "") {
        cmnMultifileupload.setAppProperty("atfino", ATFINO);
        cmnMultifileupload.setAppProperty("atcmflClNm", "0");
        cmnMultifileupload.callAppMethod("getFiles");
    } else {
        cmnMultifileupload.setAppProperty("atfino", "");
        cmnMultifileupload.setAppProperty("atcmflClNm", "0");
        cmnMultifileupload.callAppMethod("getFiles");
    }
    var voDsList = app.lookup("dsList");
    
    voDsList.clear();
    voDsList.insertRowData(0, true, row);
    
    
    util.DataMap.setValue(app, "dmDocDtl", "OFFCS_SGNNG_ATFINO", OFFCS_SGNNG_ATFINO);
    util.DataMap.setValue(app, "dmDocDtl", "OFFCS_SGNNG_ATCMFL_MNG_NO", OFFCS_SGNNG_ATCMFL_MNG_NO);
    
    
    util.DataMap.setValue(app, "dmDocDtl", "TASKWK_SYS_SE_CD", TASKWK_SYS_SE_CD);
    util.DataMap.setValue(app, "dmDocDtl", "DSPTCH_INST_NM", DSPTCH_INST_NM);
    util.DataMap.setValue(app, "dmDocDtl", "DSPTCH_INST_NO", DSPTCH_INST_NO);
    util.DataMap.setValue(app, "dmDocDtl", "SNDPTY_NM", SNDPTY_NM);
    util.DataMap.setValue(app, "dmDocDtl", "RCVR_NM_ENCPT", RCVR_NM_ENCPT);
    
    
    util.DataMap.setValue(app, "dmParam", "INO_DOC_ESNTAL_NO", INO_DOC_ESNTAL_NO);
    util.DataMap.setValue(app, "dmDocDtl", "INO_DOC_ESNTAL_NO", INO_DOC_ESNTAL_NO);
    util.DataMap.setValue(app, "dmDocDtl", "INO_DOC_TTL_NM", INO_DOC_TTL_NM);
    util.DataMap.setValue(app, "dmDocDtl", "DOC_INO_CN", DOC_INO_CN); 
    util.DataMap.setValue(app, "dmDocDtl", "SNDPTY_ID", SNDPTY_ID);
    util.DataMap.setValue(app, "dmDocDtl", "SNDNG_DT", SNDNG_DT);
    util.DataMap.setValue(app, "dmDocDtl", "RCVR_ID", RCVR_ID);
    util.DataMap.setValue(app, "dmDocDtl", "PRSL_DT", PRSL_DT);
    util.DataMap.setValue(app, "dmDocDtl", "IOBX_SE_CD", IOBX_SE_CD);
    util.DataMap.setValue(app, "dmDocDtl", "ATFINO", ATFINO);
    
    util.DataMap.setValue(app, "dmDocDtl", "RCVR_NM_ENCPT", RCVR_NM_ENCPT);
    util.DataMap.setValue(app, "dmDocDtl", "THRGH_NM", THRGH_NM);
    util.DataMap.setValue(app, "dmDocDtl", "APPA_NM", APPA_NM);
    util.DataMap.setValue(app, "dmDocDtl", "SPPRTR_NM_ENCPT", SPPRTR_NM_ENCPT);
    util.DataMap.setValue(app, "dmDocDtl", "ENFC_NM", ENFC_NM);
    util.DataMap.setValue(app, "dmDocDtl", "RCPT_NM", RCPT_NM);
    util.DataMap.setValue(app, "dmDocDtl", "RLS_YN", RLS_YN);
    util.DataMap.setValue(app, "dmDocDtl", "RLS_YN_NM", RLS_YN_NM);
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        //var dmAtfinoInfo = app.lookup("dmAtfinoInfo");
//        var image = (dmAtfinoInfo.getValue("STRG_COURS_NM") || '') + (dmAtfinoInfo.getValue("STRG_FILE_NM") || '');
//        console.log("image src:  ", image);
//        /**@type String*/
//        var vsFilePath = dmAtfinoInfo.getValue("STRG_COURS_NM") || ''; //파일경로 
//        var vsFileNm = dmAtfinoInfo.getValue("STRG_FILE_NM") || ''; //파일명
//        
//        // 톰캣 서버에서 설정한 path 경로에 따라 변경되야함
//        
//        var findIdx = vsFilePath.indexOf("fileupload");
//        vsFilePath = vsFilePath.substring(findIdx, vsFilePath.length).replace("fileupload", "/filepath");
//        
//        var strFilePath = vsFilePath + vsFileNm;

        var locArr = location.href.split("/");
        var contextPath = "";
        //var strFilePath = "";
        var realFilePath = "";
        
        var dmAtfinoInfo = app.lookup("dmAtfinoInfo");
        
        if(dmAtfinoInfo.getValue("ATFINO") == ""){
            console.log("직인 첨부파일 번호 : ATFINO === 없음");
            app.lookup("cmnimageviewer1").visible = false;
            
        }else{
            
            console.log("직인 첨부파일 번호 : ATFINO === 있음");
            
            app.lookup("cmnimageviewer1").visible = true;
            var dmAtfinoInfo = app.lookup("dmAtfinoInfo");
            // alert(dmAtfinoInfo.getValue("ATFINO"));
            
            app.lookup("cmnsinglefileuploadweb1").removeAllFiles();
            
            app.lookup("cmnsinglefileuploadweb1").getFiles();
            //strFilePath = dmAtfinoInfo.getValue("STRG_COURS_NM") + dmAtfinoInfo.getValue("STRG_FILE_NM");
            
            var vsAtfino = dmAtfinoInfo.getValue("ATFINO");
            var vsMngSn = dmAtfinoInfo.getValue("MNG_SN");
            var vsServerFileNm = dmAtfinoInfo.getValue("STRG_FILE_NM");
            
        
            if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
                contextPath = "/" + locArr[3];
               
            }
            //console.log("STRG_COURS_NM === " + dmAtfinoInfo.getValue("STRG_COURS_NM"));
            console.log("STRG_FILE_NM === " + dmAtfinoInfo.getValue("STRG_FILE_NM"));
            //realFilePath = contextPath + strFilePath.replace("/nas_data/", "/uploadfiles/").replace("C:/development/fileupload/", "/uploadfiles/").replace("C:\\development\\fileupload\\", "/uploadfiles/").replace(/\\/g, "/");
            //realFilePath = contextPath + strFilePath.replace("/nas_data/", "/uploadfiles/").replace("C:/development/fileupload/", "/uploadfiles/").replace("C:\\development\\fileupload\\", "/uploadfiles/").replace(/\\/g, "/");
            
            //realFilePath = util.File.makePreviewURL(app, strFilePath.replace(/\\/g, "/"), "");
            realFilePath = util.File.makePreviewURL(app, "", vsAtfino, vsMngSn, vsServerFileNm);
            
            console.log("realFilePath === " + realFilePath);
        }
       
        util.DataMap.setValue(app, "dmAtfinoInfo", "IMAGE_PATH", realFilePath);
        //app.lookup("img1").src = image;
        //        app.lookup('opt5').value = app.lookup('dmDocDtl').getDatas().RCVR_NM_ENCPT;
        app.lookup("grp2").redraw();
        app.lookup("grp11").redraw();
        
    });
    
    console.log("DSPTCH_INST_NM ====== " + DSPTCH_INST_NM);
    
    if (e.property == "docDtl") {
        setContentCrud("READ");
    } else {
        setContentCrud("READ_ONLY");
    }
    console.log("IOBX_SE_CD ====== " + IOBX_SE_CD);
    if (IOBX_SE_CD == "O") {
        util.Tab.setSelectedTabItemById(app, "tab1", 2);
    } else {
        util.Tab.setSelectedTabItemById(app, "tab1", 1);
    }
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    var btnList = e.control;
    
    var hostApp = app.getHostAppInstance();
    
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    
    var dmDocDtl = app.lookup("dmDocDtl");
    var dmSave = app.lookup("dmSave");
    // 저장 처리 
    // setContentCrud("SAVE");
    var iobxSeCd = util.DataMap.getValue(app, "dmSave", "IOBX_SE_CD");
    if (iobxSeCd == "O") {
        var vcGrpBoradDtl = app.lookup("grpBoardDtl2");
        var vcHtmlEdit = app.lookup("cmnHtmlEditor2");
        var vcfld = app.lookup("cmnMultifileupload2");
    } else {
        var vcGrpBoradDtl = app.lookup("grpBoardDtl");
        var vcHtmlEdit = app.lookup("cmnHtmlEditor");
        var vcfld = app.lookup("cmnMultifileupload");
    }
    var vsContent = vcHtmlEdit.getValue();
    
    dmDocDtl.copyToDataMap(dmSave);
    
    console.log("dmSave", util.DataMap.getValue(app, "dmSave", "ATFINO"));
    util.DataMap.setValue(app, "dmSave", "TYPE", "MODIFY");
    
    var cmb1 = util.DataMap.getValue(app, "dmSave", "IOBX_SE_CD");
    if (cmb1 == "") {
        util.DataMap.setValue(app, "dmSave", "IOBX_SE_CD", "B");
    }
    
    util.DataMap.setValue(app, "dmSave", "DOC_INO_CN", vsContent);
    
    //유효성 체크
    if (!util.validate(app, "grpDetail")) return;
    
    vcfld.send(doSave);
}

/*
 * "수정" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick2(e) {
    var btnSave = e.control;
    var iobxCd = util.DataMap.getValue(app, "dmDocDtl", "IOBX_SE_CD");
    
    if (iobxCd == "O") {
        setContentCrud2("UPDATE")
    } else {
        setContentCrud("UPDATE");
    }
}

function setContentCrud(psType) {
    var vcGrpCont = app.lookup("grpCont");
    
    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        
        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);
        
        app.lookup("grpBoardDtl").getLayout().setRowVisible(1, true);
        app.lookup("grpBoardDtl").getLayout().setRowVisible(2, false);
        
        util.Control.setVisible(app, false, ["btnRestore", "btnSave"]);
        //        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
        app.lookup("cmnMultifileupload").readOnly = true;
        app.lookup("cmnMultifileupload2").readOnly = true;
        app.lookup("cmnMultifileupload3").readOnly = true;
    } else if (psType == "READ_ONLY") {
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        
        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);
        
        app.lookup("grpBoardDtl").getLayout().setRowVisible(1, true);
        app.lookup("grpBoardDtl").getLayout().setRowVisible(2, false);
        
        util.Control.setVisible(app, false, ["btnRestore", "btnSave"]);
        //        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
        app.lookup("cmnMultifileupload").readOnly = true;
        app.lookup("cmnMultifileupload2").readOnly = true;
        app.lookup("cmnMultifileupload3").readOnly = true;
    } else {
        if (psType == "UPDATE") {
            //var vcGrpDtail = app.lookup("grpDetail");
            app.lookup("grpBoardDtl").getLayout().setRowVisible(1, false);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(2, true);
            util.Control.setReadOnly(app, false, "grpDetail");
            
            var vcEditer = app.lookup("cmnHtmlEditor");
            var vsSeltContVal = util.DataSet.getValue(app, "dsList", 0, "DOC_INO_CN");
            
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(vsSeltContVal);
            });
            app.lookup("cmnMultifileupload").readOnly = false;
            app.lookup("cmnMultifileupload2").readOnly = false;
            app.lookup("cmnMultifileupload3").readOnly = false;
        }
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
        vcGrpCont.getLayout().setRowVisible(0, false);
        vcGrpCont.getLayout().setRowVisible(1, true);
        
        //        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnRestore", "btnSave"]);
    }
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    var iobxCd = util.DataMap.getValue(app, "dmDocDtl", "IOBX_SE_CD");
    if (iobxCd == "O") {
        util.Control.setVisible(app, false, ["btnRestore", "btnSave"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
        util.Tab.setSelectedTabItemById(app, "tab1", 2);
    } else {
        setContentCrud("READ");
    }
}

function doSave() {
    var iobxCd = util.DataMap.getValue(app, "dmSave", "IOBX_SE_CD");
    if (iobxCd == "O") {
        var vcfld = app.lookup("cmnMultifileupload2");
    } else {
        var vcfld = app.lookup("cmnMultifileupload");
    }
    
    util.DataMap.setValue(app, "dmSave", "ATFINO", vcfld.atfino);
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        
        if (pbSuccess) {
            var hostApp = app.getHostAppInstance();
            
            if (hostApp.hasAppMethod("doList")) {
                hostApp.callAppMethod("doList", "save");
                app.lookup("dmSave").clear();
                util.Control.redraw(app, "grpData");
            }
            
            if (hostApp.hasAppMethod("selectMdiItem")) {
                hostApp.callAppMethod("selectMdiItem", 1);
            }
            
        }
    });
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    var btnDelete = e.control;
    
    util.DataSet.setValue(app, "dsList", 0, "TYPE", "DELETE");
    util.Msg.confirm(app, "CRM-M002", null, function() {
        util.DataMap.setValue(app, "dmSave", "INO_DOC_ESNTAL_NO", util.DataMap.getValue(app, "dmDocDtl", "INO_DOC_ESNTAL_NO"));
        util.Submit.send(app, "subDelete", function(pbSuccess) {
            
            if (pbSuccess) {
                var hostApp = app.getHostAppInstance();
                
                if (hostApp.hasAppMethod("doList")) {
                    hostApp.callAppMethod("doList", "save");
                    app.lookup("dmSave").clear();
                    util.Control.redraw(app, "grpData");
                }
                
                if (hostApp.hasAppMethod("selectMdiItem")) {
                    hostApp.callAppMethod("selectMdiItem", 1);
                }
                
            }
        });
    });
}

/*
 * "주소록" 버튼(btnAddr2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddr2Click(e) {
    var btnAddr2 = e.control;
    // console.log(util.DataSet.)
    var iobxSeCd = util.DataMap.getValue(app, "dmDocDtl", "IOBX_SE_CD");
    console.log("IOBX_SE_CD", iobxSeCd);
    if (iobxSeCd == "B" || iobxSeCd == "O") {
        docRcvrPopup();
    } else if (iobxSeCd == "G") {
        businessRcvrUsrPopup();
    }
    
}

function docRcvrPopup() {
    util.Dialog.open(app, "app/itgcms/wrksupt/docsr/DocRcvrUsrPopup", "주소록", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnVal = dialog.returnValue;
        
        if (dialog.returnValue != null && dialog.returnValue.indexOf("|") > -1) {
            var tmpArr = dialog.returnValue.split("^");
            var vsInfo = "";
            for (var i = 0; i < tmpArr.length; i++) {
                
                var datas = tmpArr[i].split("|");
                var USER_ID = datas[0];
                var FLNM = datas[1];
                var SXDC_SE_CD = datas[2];
                var MBL_TELNO = datas[3];
                var EML_ADDR = datas[4];
                var MSNGR_ID = datas[5];
                var UNT_SYSTEM = datas[6];
                var INST_NM = datas[7];
                var MEMBER_TYPE = datas[8];
                var MEMBER_NO = datas[9];
                
                var vsVal = USER_ID;
                vsInfo += vsVal + ",";
            }
            vsInfo.slice(0, -1);
            app.lookup("ipbTit2").value = vsInfo;
        }
    });
    
}

function businessRcvrUsrPopup() {
    util.Dialog.open(app, "app/itgcms/wrksupt/docsr/DocRcvrDsgn", "주소록", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(returnVal)) {
            var vsInfo = "";
            
            returnVal.forEach(function(val, idx) {
                var vsVal = val["userId"];
                vsInfo += vsVal + ",";
            });
            vsInfo.slice(0, -1);
            app.lookup("ipbTit2").value = vsInfo;
        }
        
    });
}

/*
 * "보관" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave2Click(e) {
    var btnSave2 = e.control;
    
    var dmDocDtl = app.lookup("dmDocDtl");
    var dmSave = app.lookup("dmSave");
    
    dmDocDtl.copyToDataMap(dmSave);
    
    var btnSave2 = app.lookup("btnSave2");
    var vcGrpBoradDtl = app.lookup("grpBoardDtl");
    var vcHtmlEdit = app.lookup("cmnHtmlEditor");
    var vcfld = app.lookup("cmnMultifileupload");
    
    // 수정이 클릭된 상태 여부 체크 
    if (btnSave2.visible) { // 저장 버튼 활성화 일 경우 수정 눌러진 상태. 최신값을 받아와야함.
        
        var vsContent = vcHtmlEdit.getValue();
        util.DataMap.setValue(app, "dmSave", "TYPE", "MODIFY");
        
        console.log()
        var cmb1 = util.DataMap.getValue(app, "dmSave", "IOBX_SE_CD");
        if (cmb1 == "") {
            util.DataMap.setValue(app, "dmSave", "IOBX_SE_CD", "B");
        }
        
        util.DataMap.setValue(app, "dmSave", "DOC_INO_CN", vsContent);
    }
    vcfld.send(fileUploadReturn);
    
}

function fileUploadReturn() {
    
    var vcfld = app.lookup("cmnMultifileupload");
    
    util.DataMap.setValue(app, "dmSave", "ATFINO", vcfld.atfino);
    
    // 보관 상태로 값을 전환한다.
    util.Submit.send(app, "subCabinet", function(pbSuccess) {
        
        if (pbSuccess) {
            var hostApp = app.getHostAppInstance();
            
            if (hostApp.hasAppMethod("doList")) {
                hostApp.callAppMethod("doList", "save");
                app.lookup("dmSave").clear();
                util.Control.redraw(app, "grpData");
            }
            
            if (hostApp.hasAppMethod("selectMdiItem")) {
                hostApp.callAppMethod("selectMdiItem", 1);
            }
            
        }
    });
}

function setContentCrud2(val) {
    var atfino = util.DataMap.getValue(app, "dmDocDtl", "ATFINO");
    var vcGrpCont = app.lookup("grpCont2");
    util.Tab.setSelectedTabItemById(app, "tab1", 3);
    var cmnMultifileupload = app.lookup("cmnMultifileupload2");
    if (atfino != "") {
        cmnMultifileupload.setAppProperty("atfino", atfino);
        cmnMultifileupload.setAppProperty("atcmflClNm", "0");
        cmnMultifileupload.callAppMethod("getFiles");
    }
    
    //var vcGrpDtail = app.lookup("grpDetail");
    app.lookup("grpBoardDtl2").getLayout().setRowVisible(1, false);
    app.lookup("grpBoardDtl2").getLayout().setRowVisible(2, true);
    util.Control.setReadOnly(app, false, "grpDetail2");
    
    var vcEditer = app.lookup("cmnHtmlEditor2");
    var vsSeltContVal = util.DataSet.getValue(app, "dsList", 0, "DOC_INO_CN");
    
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
        vcEditer.setValue(vsSeltContVal);
    });
    util.Control.setReadOnly(app, false, "grpBoardDtl2");
    
    vcGrpCont.getLayout().setRowVisible(0, false);
    vcGrpCont.getLayout().setRowVisible(1, true);
    
    util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
    util.Control.setVisible(app, true, ["btnRestore", "btnSave"]);
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileuploadweb1FileChange(e){
    //var cmnsinglefileuploadweb1 = e.control;
    var cmnsinglefileupload = e.control;
    var cmniageviewer = app.lookup("cmnimageviewer1");
    
    var vaNewFile = cmnsinglefileupload.getFileList();
    cmniageviewer.removeAllViewImage();
    cmniageviewer.addViewImage(vaNewFile);
}
