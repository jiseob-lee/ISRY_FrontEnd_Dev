/************************************************
 * @파일명 : bbsVocDetail.js
 * @프로그램명 :  
 * @작성자 : KIM MYEONGHEE
 * @작성일자: 2022. 4. 27. 오전 9:26:17
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : KIM MYEONGHEE
 * - 디자인 : lee.sangtek 2022-06-07
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mbIsSave = false; // 저장여부
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    
    var voDsBrdDtlList = app.lookup("dsBoardList");
    var voDmDtlParma = app.lookup("dmDtlParam");
    //    app.lookup("dtiWrtDt").value = moment().format("YYYY-MM-DD");
    
    if (!poData) return;
    
    voDmDtlParma.build(poData);
    
    if (psType == "BORDCREATE") {
        //        voDsBrdDtlList.clear();
        //        voDsBrdDtlList.insertRowData(0, true, poData);
        //        
        //        setDtlCrud("BORDCREATE");
        
    } else if (psType == "BORDREAD") {
        doDtlList();
    } else if (psType == "RPLYREAD") {
        doDtlList();
    }
    
}
exports.setDtlData = setDtlData;

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    var num = app.lookup("dmDtlParam").getValue("NUM");
    //    if(num == 1){
    //        //조회 서브미션 호출
    //        util.Submit.send(app, "subDtlList", function(pbSuccess) {
    //            if (pbSuccess) {
    //                
    //                app.lookup("grpBoardDtl").redraw();
    //                
    //                if (psStatus) {
    //                    //갱신된 데이터가 조회되었습니다.
    //                    util.Msg.notify(app, "INF-M005");
    //                } else {
    //                    //조회되었습니다.
    //                    util.Msg.notify(app, "INF-M001");
    //                }
    //                if (app.lookup("dsBoardList").getValue(0, "SUB_COUNT") > 0) {
    //                    app.lookup("btn20").enabled = false;
    //                }else{
    //                    app.lookup("btn20").enabled = true;
    //                }
    //            }
    //            
    //        });
    //    }else{
    //조회 서브미션 호출
    util.Submit.send(app, "subReDetailList", function(pbSuccess) {
        
        if (pbSuccess) {
            console.log("dslist : " + app.lookup("dsRplyList").getRowCount());
            
            var vcGrpDetailLayout = app.lookup("grpBoardDtl").getLayout();
            
            var dsBoardList = app.lookup("dsBoardList");
            var vaWrtrMblTelno = util.Validator.phoneFormatter(dsBoardList.getValue(0, "MBL_TELNO_ENCPT"), 1);
            app.lookup("ipbMblTelno").value = vaWrtrMblTelno;
            
            /*
             * 2023.05.31
             * Control ID = cbgInqIreType 인 체크박스그룹의 데이터는 시간이 없어서 임시로 직접 입력해놓음
             * ※ 코드 변경이 있을수 있으므로 추후에 공통코드(VOC_INQIRE_TYPE_SE_CD) 데이터 바인딩 시켜야함
             */
            var vaVocInqireType = dsBoardList.getValue(0, "VOC_INQIRE_TYPE_SE_CD");
            if (vaVocInqireType == "01") {
                vcGrpDetailLayout.setRowVisible(3, false);
            } else {
                vcGrpDetailLayout.setRowVisible(3, true);
            }
            
            var yc1388FileUrl = dsBoardList.getValue(0, "YC1388_FILE_URL_ADDR");
            
            app.lookup("txa1").value = "";
            
            util.Control.redraw(app, "grpDetail");
            
            util.Control.redraw(app, "grp1");
            
            doRplyList();
            if (psStatus) {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        
    });
    //    }
    
};

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doRplyList(psStatus) {
    
    var vcGrpCmtList = app.lookup("grp1");
    // 타이틀을 제외한 댓글항목 초기화
    vcGrpCmtList.getChildren().forEach(function(ctrl) {
        if (ctrl.type != "udc.com.comFormTitle") {
            vcGrpCmtList.removeChild(ctrl, true);
        }
    });
    console.log("doRplyList")
    //조회 서브미션 호출
    util.Submit.send(app, "subReDetailList", function(pbSuccess) {
        if (pbSuccess) {
            var count = app.lookup('dsRplyList').getRowDataRanged().length;
            var container = app.lookup("grp1");
            
            if (count == 0) {
                var vcOptNonCmt = new cpr.controls.Output("optNonCmt");
                vcOptNonCmt.value = "작성된 댓글이 없습니다.";
                vcOptNonCmt.style.css({
                    "text-align": "center"
                });
                container.addChild(vcOptNonCmt, {
                    "width": "100px",
                    "height": "25px"
                });
            } else {
                for (var i = 0; i < count; i++) {
                    var group_12 = new cpr.controls.Container("grp4" + i);
                    group_12.style.setClasses(["form-box"]);
                    
                    // Layout
                    var formLayout_8 = new cpr.controls.layouts.FormLayout();
                    formLayout_8.scrollable = false;
                    formLayout_8.topMargin = "0px";
                    formLayout_8.rightMargin = "0px";
                    formLayout_8.bottomMargin = "0px";
                    formLayout_8.leftMargin = "0px";
                    formLayout_8.horizontalSpacing = "0px";
                    formLayout_8.verticalSpacing = "0px";
                    formLayout_8.setColumns(["100px", "1fr", "80px"]);
                    formLayout_8.setColumnAutoSizing(0, true);
                    formLayout_8.setRows(["1fr"]);
                    formLayout_8.setRowAutoSizing(0, true);
                    group_12.setLayout(formLayout_8);
                    container.addChild(group_12, {
                        "autoSize": "none",
                        "width": "1260px",
                        "height": "1fr"
                    });
                    
                    var output_15 = new cpr.controls.Output("opt3" + i);
                    output_15.style.setClasses(["label"]);
                    
                    console.log("날짜 :::::::" + app.lookup("dsRplyList").getValue(i, "LAST_MDFCN_DT"));
                    output_15.bind("value").toDataSet(app.lookup("dsRplyList"), "LAST_MDFCN_DT", i);
                    
                    group_12.addChild(output_15, {
                        "colIndex": 0,
                        "rowIndex": 0,
                        "horizontalAlign": "center"
                    });
                    
                    var textArea_2 = new udc.cmn.cmnAutoHeightTextArea("txa2" + i);
                    textArea_2.readOnly = true;
                    textArea_2.maxLength = 13300;
                    textArea_2.style.css({
                        "border-right-style": "none",
                        "border-left-style": "none",
                        "border-bottom-style": "none",
                        "border-top-style": "none"
                    });
                    textArea_2.bind("value").toDataSet(app.lookup("dsRplyList"), "CMNT_CN", i);
                    group_12.addChild(textArea_2, {
                        "colIndex": 1,
                        "rowIndex": 0
                    });
                    
                    var group_13 = new cpr.controls.Container("grp5" + i);
                    // Layout
                    var formLayout_9 = new cpr.controls.layouts.FormLayout();
                    formLayout_9.scrollable = false;
                    formLayout_9.setColumns(["1fr"]);
                    formLayout_9.setRows(["1fr", "28px", "28px", "1fr"]);
                    group_13.setLayout(formLayout_9);
                    group_12.addChild(group_13, {
                        "colIndex": 2,
                        "rowIndex": 0
                    });
                    
                    var button_7 = new cpr.controls.Button("btnDelete2" + i);
                    button_7.value = "삭제";
                    button_7.userData("idx", i);
                    button_7.userData("btnDeleteId", button_7.id);
                    button_7.userData("rgtrid", app.lookup("dsRplyList").getValue(i, "FRST_RGTR_ID"));
                    button_7.userData("boardSeq", app.lookup("dsRplyList").getValue(i, "BBSCTT_ESNTAL_NO"));
                    button_7.userData("rplySeq", app.lookup("dsRplyList").getValue(i, "CMNT_ESNTAL_NO"));
                    
                    console.log("삭제 :::::::" + app.lookup("dsRplyList").getValue(i, "CMNT_ESNTAL_NO"));
                    
                    button_7.userData("oBbscttTypeSeCd", app.lookup("dsRplyList").getValue(i, "BBSCTT_TYPE_SE_CD"));
                    button_7.iconAlign = "left";
                    button_7.style.setClasses(["btn-book-mark-select"]);
                    if (typeof onBtnDelete2Click == "function") {
                        button_7.addEventListener("click", onBtnDelete2Click);
                    }
                    group_13.addChild(button_7, {
                        "colIndex": 0,
                        "rowIndex": 2,
                        "horizontalAlign": "center",
                        "width": 60,
                        "height": 25
                    });
                    
                    var button_6 = new cpr.controls.Button("btnRevise2" + i);
                    button_6.value = "수정";
                    button_6.userData("idx", i);
                    button_6.userData("tx", textArea_2.id);
                    button_6.userData("revise2", button_6.id);
                    button_7.userData("btnDelete2", button_7.id);
                    button_6.userData("rgtrid", app.lookup("dsRplyList").getValue(i, "FRST_RGTR_ID"));
                    button_6.userData("boardSeq", app.lookup("dsRplyList").getValue(i, "BBSCTT_ESNTAL_NO"));
                    button_6.userData("rplySeq", app.lookup("dsRplyList").getValue(i, "CMNT_ESNTAL_NO"));
                    button_6.userData("oBbscttTypeSeCd", app.lookup("dsRplyList").getValue(i, "BBSCTT_TYPE_SE_CD"));
                    button_6.style.setClasses(["btn-book-mark-select"]);
                    if (typeof onBtnRevise2Click == "function") {
                        
                        console.log("수정 :::::::" + app.lookup("dsRplyList").getValue(i, "CMNT_ESNTAL_NO"));
                        
                        button_6.addEventListener("click", onBtnRevise2Click);
                    }
                    group_13.addChild(button_6, {
                        "colIndex": 0,
                        "rowIndex": 1,
                        "horizontalAlign": "center",
                        "width": 60,
                        "height": 25
                    });
                    
                    var rgtrId = button_7.userData("rgtrid");
                    var logId = util.Auth.getUserInfo(app, "USER_ID");
                    var userGroupAuthrt = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
                    
                    if (rgtrId == logId || userGroupAuthrt != 340) {
                        
                        button_7.enabled = true;
                        button_6.enabled = true;
                        
                    } else {
                        
                        button_7.enabled = false;
                        button_6.enabled = false;
                        
                    }
                    
                }
            }
            
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "닫기" 버튼(btnList2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnList2Click(e) {
    var hostApp = app.getHostAppInstance();
    
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);
    }
    
    // 컨테이너에 스크롤이 포함된경우 최상단으로 변경
    app.getContainer().scrollTo(0, 0);
}

/*
 * "수정" 버튼(btnRevise2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRevise2Click(e) {
    var btnRevise2 = e.control;
    var boardSeq = btnRevise2.userData("boardSeq");
    var rplySeq = btnRevise2.userData("rplySeq");
    var tx = btnRevise2.userData("tx");
    var revise2 = btnRevise2.userData("revise2");
    var idx = btnRevise2.userData("idx");
    var delId = app.lookup("btnDelete2" + idx).id;
    console.log("boardSeq = " + boardSeq);
    var rgtrId = btnRevise2.userData("rgtrid");
    
    var logId = util.Auth.getUserInfo(app, "USER_ID");
    
    if (btnRevise2.value == "저장") {
        var rplyCn = app.lookup(tx).value;
        console.log("rplyCn =" + rplyCn);
        util.DataSet.setValue(app, "dsRplyList", idx, "CMNT_CN", rplyCn);
        util.DataSet.setValue(app, "dsRplyList", idx, "BBSCTT_ESNTAL_NO", boardSeq);
        util.DataSet.setValue(app, "dsRplyList", idx, "CMNT_ESNTAL_NO", rplySeq);
        
        console.log("rplyCn :::::::" + rplyCn);
        console.log("boardSeq :::::::" + boardSeq);
        console.log("rplySeq :::::::" + rplySeq);
        
        // 저장 서브미션 호출
        util.Submit.send(app, "subRplySave", function(pbSuccess) {
            if (pbSuccess) {
                //                var vnBbsRplyNo = app.lookup("subRplySave").getMetadata("CMNT_ESNTAL_NO");
                util.DataMap.setValue(app, "dmRplyParam", "CMNT_ESNTAL_NO", rplySeq);
                
                util.Control.setValue(app, delId, "삭제");
                util.Control.setValue(app, revise2, "수정");
                util.Control.setReadOnly(app, true, tx);
                doRplyList();
            }
        });
    }
    
    util.Control.setReadOnly(app, false, tx);
    util.Control.setValue(app, revise2, "저장");
    util.Control.setValue(app, "btnDelete2" + idx, "취소");
    util.Control.setFocus(app, tx);
}

/*
 * "삭제" 버튼(btnDelete2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDelete2Click(e) {
    var btnDelete2 = e.control;
    //댓글삭제
    var boardSeq = btnDelete2.userData("boardSeq");
    var rplySeq = btnDelete2.userData("rplySeq");
    var idx = btnDelete2.userData("idx");
    var btnDeleteId = btnDelete2.userData("btnDeleteId");
    var reviseId = app.lookup("btnRevise2" + idx).id;
    var delId = app.lookup("btnDelete2" + idx).id;
    console.log("boardSeq = " + boardSeq);
    var rgtrId = btnDelete2.userData("rgtrid");
    
    var logId = util.Auth.getUserInfo(app, "USER_ID");
    
    if (rgtrId != logId) {
        util.Msg.alert(app, "삭제권한이 없습니다.");
        return false;
    }
    
    if (btnDelete2.value == "삭제") {
        util.DataSet.setValue(app, "dsRplyList", idx, "BBSCTT_ESNTAL_NO", boardSeq);
        util.DataSet.setValue(app, "dsRplyList", idx, "CMNT_ESNTAL_NO", rplySeq);
        
        util.Msg.confirm(app, "CRM-M002", null, function() {
            //            util.DataSet.deleteRow(app, "dsRplyList", idx);
            util.DataSet.deleteRow(app, "dsRplyList", idx);
            util.Submit.send(app, "subRplySave", function(pbSuccess) {
                if (pbSuccess) {
                    doRplyList();
                }
            });
        });
        
        app.lookup("grp1").redraw();
    }
    util.Control.setReadOnly(app, true, "txa2" + idx);
    util.Control.setValue(app, reviseId, "수정");
    util.Control.setValue(app, btnDeleteId, "삭제");
}

/*
 * "댓글 저장" 버튼(btnComtSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnComtSaveClick(e) {
    var btnComtSave = e.control;
    var rplyContent = app.lookup("txa1").value;
    var voDsReply = app.lookup("dsRplyList");
    var voRplyParam = app.lookup("dmRplyParam");
    
    if (rplyContent.trim() == "" || rplyContent == null) {
        util.Msg.alert(app, "내용을 입력해주세요", function() {
            app.lookup("txa1").focus();
        }, "내용입력");
        return false;
        
    }
    
    var voUserNm = util.Auth.getUserInfo(app, "USER_NM");
    var bbsNo = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO");
    var bbsTypeSeCd = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_TYPE_SE_CD");
    voRplyParam.setValue("WRTR_NM_ENCPT", voUserNm);
    voRplyParam.setValue("BBSCTT_ESNTAL_NO", bbsNo);
    voRplyParam.setValue("BBSCTT_TYPE_SE_CD", bbsTypeSeCd);
    
    voDsReply.clear();
    voDsReply.insertRowData(0, true, voRplyParam.getDatas());
    
    util.DataSet.setValue(app, "dsRplyList", 0, "CMNT_CN", rplyContent);
    
    console.log("rplyContent ::::::::::::::::" + rplyContent);
    
    doRplySave();
}

/**
 * 데이터 저장 서브미션 호출
 * @param psStatus - 요청 상태
 */
function doRplySave(psStatus) {
    // 저장 서브미션 호출
    util.Submit.send(app, "subRplySave", function(pbSuccess) {
        
        if (pbSuccess) {
            var vnBbsRplyNo = app.lookup("subRplySave").getMetadata("CMNT_ESNTAL_NO");
            util.DataMap.setValue(app, "dmRplyParam", "CMNT_ESNTAL_NO", vnBbsRplyNo);
            app.lookup("txa1").value = "";
            doRplyList();
        }
    });
}

/*
 * "메일쓰기" 버튼(btn20)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn20Click2(e) {
    var btn20 = e.control;
    var data = {
        type: "READ",
        LINK_BBSCTT_ESNTAL_NO: util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),
        /* 게시글고유번호 */
        LINK_TYPE_SE_CD: "09",
        /* 게시글유형구분코드 */
        LINK_RETE_ESNTAL_NO: util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),
        /* 답글고유번호 */
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송", 940, 760, function( /*cpr.events.CUIEvent*/ e) {}, data);
}

/*
 * "문자발송" 버튼(btnAdd5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd5Click(e) {
    var btnAdd5 = e.control;
    
    var data = "";
    
    var dsBoardList = app.lookup("dsBoardList").getRowData(0);
    var vaChrctrHpeYN = dsBoardList.CHRCTR_YN
    
    console.log("vaChrctrHpeYN ::: " + vaChrctrHpeYN);
    
    if (vaChrctrHpeYN == "Y") {
        data = {
            RECEIVER_SMS: dsBoardList.MBL_TELNO_ENCPT.replace("-", ""),
            RECEIVER_FLNM: dsBoardList.WRTR_NM_ENCPT,
            CONTENTS: '[Web발신]\n' + '고객의 소리 답변이 메일로 발송되었습니다.\n' + '-청소년사이버상담센터-'
        }
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/sms/SmsSend", "문자 발송", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
    }, data);
}

/*
 * 아웃풋(opt2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt2Click(e) {
    var opt2 = e.control;
    
    var vaFileUrlAddr = opt2.value;
    
    if (vaFileUrlAddr != "-") {
        var vaOpenUrl = "https://" + vaFileUrlAddr;
        
        console.log("vaOpenUrl ::: " + vaOpenUrl);
        
        if (vaOpenUrl != null && vaOpenUrl != "") {
            window.open(vaOpenUrl, vaOpenUrl, "target='_blank'");
        }
    }
}