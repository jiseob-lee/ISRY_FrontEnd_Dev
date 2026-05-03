/************************************************
 * @파일명 : aprslMng_dtl_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 5:16:01
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - 수정 : 2022. 6. 15. Cha.Yoon.Hee 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var sEvfoMngSn = ""; // 평가지관리일련번호
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subEvlSeMngSeInq", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            setEvlWrtGroup();
            
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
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
    
    var voInitValue = app.getHostProperty("initValue");
    
    console.log("voInitValue 000 ::::: " + voInitValue["APRAI_MNG_DTL_SN"]);
    
    if (voInitValue) {
        var dmSearch = app.lookup("dmSearch");
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]); // 평가지관리일련번호
        dmSearch.setValue("APRAI_ID", voInitValue["APRAI_ID"]); // 평가자아이디
        dmSearch.setValue("APRAI_MNG_DTL_SN", voInitValue["APRAI_MNG_DTL_SN"]);
        
        console.log("평가자아이디 000 ::::: " + voInitValue["APRAI_ID"]);
        
        sEvfoMngSn = dmSearch.getValue("EVFO_MNG_SN");
        
        // 조회 서브미션 호출
        util.Submit.send(app, "subEvlSeMngInq", function(pbSuccess) {
            if (pbSuccess) {
                dmSearch.setValue("APRAI_MNG_DTL_SN", app.lookup("dsEvlSeMngInq").getValue(0, "APRAI_MNG_DTL_SN")); // 평가자관리상세일련번호    
                dmSearch.setValue("EVL_GROUP_TYPE_SE_CD", app.lookup("dsEvlSeMngInq").getValue(0, "EVL_GROUP_TYPE_SE_CD")); // 평가그룹유형구분코드
                dmSearch.setValue("APRAI_ID", app.lookup("dsEvlSeMngInq").getValue(0, "APRAI_ID")); // 평가자아이디
                // 조회 서브미션 호출
                util.Submit.send(app, "subEvlSeMngSeInq", function(pbSuccess) {
                    if (pbSuccess) {
                        //조회되었습니다.
                        util.Msg.notify(app, "INF-M001");
                        
                        setEvlWrtGroup();
                        
                        util.Control.redraw(app, "grd3");
                        util.Control.redraw(app, "grd2");
                    }
                });
            }
        });
    }
}

///*
// * "작성" 버튼(btn1)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtn1Click(/* cpr.events.CMouseEvent */ e){
//    /** 
//     * @type cpr.controls.Button
//     */
//    var btn1 = e.control;
//    
//    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/flfmtRlvneEvl_reg", "채팅상담 수행 적절성 평가표", 940, 900, function(){
//        
//    });
//}

///*
// * "90" 아웃풋(opt38)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onOpt38Click(/* cpr.events.CMouseEvent */ e){
//    /** 
//     * @type cpr.controls.Output
//     */
//    var opt38 = e.control;
//    
//    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/flfmtRlvneEvl_dtl", "채팅상담 수행 적절성 평가표", 940, 760, function(){
//        
//    });
//}

/*
 * "닫기" 버튼(btn20)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtn20Click(e) {
    var btn20 = e.control;
    
    app.close();
}

/*
 * "작성" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 작성버튼
 */
function onBtn9Click(e) {
    var btn9 = e.control;
    
    var objGrd = app.lookup("grd2");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    console.log("APRAI_ID ::::: " + app.lookup("dsEvlSeMngList").getValue(oRow, "APRAI_ID"));
    
    var initValue = {
        mode: "U",
        EVL_TRGT_SN: app.lookup("dsEvlSeMngList").getValue(oRow, "EVL_TRGT_SN"),
        EVFO_MNG_SN: sEvfoMngSn,
        CONSTT_ID: app.lookup("dsEvlSeMngList").getValue(oRow, "CONSTT_ID"),
        APRAI_ID: app.lookup("dsEvlSeMngList").getValue(oRow, "APRAI_ID"),
        PIVOT_COL: app.lookup("dsEvlSeMngList").getValue(oRow, "PIVOT_COL"),
        SRVY_KND_SE_CD: app.lookup("dsEvlSeMngList").getValue(oRow, "SRVY_KND_SE_CD"),
        APRAI_MNG_DTL_SN: app.lookup("dsEvlSeMngList").getValue(oRow, "APRAI_MNG_DTL_SN"),
        EVL_MNG_SN: app.lookup("dsEvlSeMngList").getValue(oRow, "EVL_MNG_SN")
    }
    
    if (app.lookup("dsEvlSeMngList").getValue(oRow, "SRVY_KND_SE_CD") == "채팅") {
        
        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/flfmtRlvneEvl_dtl", "채팅상담 수행 적절성 평가표", 940, 760, function() {
            doList("save");
        }, initValue);
        
    } else if (app.lookup("dsEvlSeMngList").getValue(oRow, "SRVY_KND_SE_CD") == "게시판") {
        
        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/flfmtRlvneEvl_dtl", "게시판상담 수행 적절성 평가표", 940, 760, function() {
            doList("save");
        }, initValue);
        
    } else if (app.lookup("dsEvlSeMngList").getValue(oRow, "SRVY_KND_SE_CD") == "메신저") {
        
        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/flfmtRlvneEvl_dtl", "메신저상담 수행 적절성 평가표", 940, 760, function() {
            doList("save");
        }, initValue);
    }
    
}

/*
 * 조회된 데이터 셋의
 */
function setEvlWrtGroup() {
    
    var vcHghrkGrp = app.lookup("grpEvlList");
    console.log("최상위 그룹 안에 생성된 컨트롤 갯수 === " + vcHghrkGrp.getChildrenCount());
    
    if (vcHghrkGrp.getChildrenCount() > 1) {
        
        vcHghrkGrp.removeAllChildren();
        
    }
    
    var vsDsEvlWrtList = app.lookup("dsEvlWrtList");
    console.log("조회된 데이터 갯수 === " + vsDsEvlWrtList.getRowCount());
    
    if (vsDsEvlWrtList.getRowCount() == 0) {
        
        app.lookup("cominfomsg1").InfoMessage = "조회된 내역이 없습니다.";
        return false;
        
    }
    
    var groupCnt; //  생성할 Group 갯수
    var rowHeightArr = ["25px"]; //  생성할 Row의 Height 배열
    
    var voRowArr = vsDsEvlWrtList.getValue(0, "PRVSON_NM").split(",");
    
    voRowArr.forEach(function(each) {
        rowHeightArr.push("25px");
    });
    
    groupCnt = Math.ceil((vsDsEvlWrtList.getRowCount() / voRowArr.length) / 8);
    
    console.log("생성해야할 Row 갯수 === " + voRowArr.length);
    console.log("생성될 Group 갯수 === " + groupCnt);
    console.log("생성할 Row의 Height 배열 === " + rowHeightArr);
    
    for (var i = 0; i < groupCnt; i++) {
        
        var columnWidthsArr = ["100px", "100px"]; //  생성할 Column의 Widths 배열
        
//        var finalIdx = ((i + 1) * voRowArr.length * 8 - 1);
        var finalIdx = vsDsEvlWrtList.getRowCount() - 1;
        var vsNewDsEvlWrtList = app.lookup("dsNewEvlWrtList");
        vsNewDsEvlWrtList.clearData();
        
        
//        if ((i+1) == groupCnt) {
//           
//           if ( (((i + 1) * voRowArr.length * 8)) > vsDsEvlWrtList.getRowCount() ) {
//               finalIdx = vsDsEvlWrtList.getRowCount() - 1;
//           }
//            
//        }

        if ( (((i + 1) * voRowArr.length * 8)) < vsDsEvlWrtList.getRowCount() ) {
            finalIdx = ((i + 1) * voRowArr.length * 8 - 1);
        }
        
        console.log(vsDsEvlWrtList.getRowDataRanged(i * voRowArr.length * 8, finalIdx));
        vsDsEvlWrtList.getRowDataRanged(i * voRowArr.length * 8, finalIdx).forEach(function(row){
        	vsNewDsEvlWrtList.addRowData(row);
        });
        
        var voColumnArr = vsNewDsEvlWrtList.getUnfilteredDistinctValues("CONSTT_ID");
        voColumnArr.forEach(function(each, idx) {
            if (idx != "7") {
                
                columnWidthsArr.push("100px");
                
            }
        });
        console.log("생성해야할 Column 갯수 === " + voColumnArr.length);
        console.log("생성할 Column의 Widths 배열 === " + columnWidthsArr);
        
        console.log("동적 폼 생성");
        var vcGrpForm = new cpr.controls.Container("_evlWrtGroup" + i);
        vcGrpForm.style.addClass("form-box");
        
        var voFormLayout = new cpr.controls.layouts.FormLayout();
        voFormLayout.scrollable = false;
        voFormLayout.horizontalSeparatorWidth = 1;      
        voFormLayout.verticalSeparatorWidth = 1;
        voFormLayout.horizontalSpacing = "0px";
        voFormLayout.verticalSpacing = "0px";
        voFormLayout.setRows(["26px"]);
        voFormLayout.setUseRowShade(0, true);
        voFormLayout.setColumns(columnWidthsArr);
        voFormLayout.setUseColumnShade(0, true);
        vcGrpForm.setLayout(voFormLayout);
        
        (function(container) {
            
            console.log("동적 폼 안의 컨트롤 생성");
            var vcGubunOpt = new cpr.controls.Output("_optGubun" + i);
            vcGubunOpt.value = "구분";
            vcGubunOpt.style.css({
                "text-align": "center",
                "font-weight": "bold"
            });
            
            vcGrpForm.addChild(vcGubunOpt, {
                "rowIndex": 0,
                "colIndex": 0
            });
            
            voRowArr.forEach(function(each, rowIdx) {
                
                vcGrpForm.getLayout().insertRows(["26px"]);
//                vcGrpForm.getLayout().insertColumns(["100px"]);
                
                if (each == "01") {
                    
                    var vcChatOpt = new cpr.controls.Output("_optChat" + i);
                    vcChatOpt.value = "채팅";
                    vcChatOpt.style.css({
                        "text-align": "center",
                        "font-weight": "bold"
                    });
                    
                    vcGrpForm.addChild(vcChatOpt, {
                        "rowIndex": rowIdx + 1,
                        "colIndex": 0
                    });
                    
                } else if (each == "02") {
                    
                    var vcBoardOpt = new cpr.controls.Output("_optBoard" + i);
                    vcBoardOpt.value = "게시판";
                    vcBoardOpt.style.css({
                        "text-align": "center",
                        "font-weight": "bold"
                    });
                    
                    vcGrpForm.addChild(vcBoardOpt, {
                        "rowIndex": rowIdx + 1,
                        "colIndex": 0
                    });
                    
                } else if (each == "03") {
                    
                    var vcMsgOpt = new cpr.controls.Output("_optMsg" + i);
                    vcMsgOpt.value = "메신저";
                    vcMsgOpt.style.css({
                        "text-align": "center",
                        "font-weight": "bold"
                    });
                    
                    vcGrpForm.addChild(vcMsgOpt, {
                        "rowIndex": rowIdx + 1,
                        "colIndex": 0
                    });
                    
                }
                
                var vaTargetRows = vsNewDsEvlWrtList.findAllRow("SRVY_KND_SE_CD == '" + each + "'");
                console.log(vaTargetRows.length);
                
                vaTargetRows.forEach(function(row, colIdx){
                    
                    var evlTrgtSn = row.getValue("EVL_TRGT_SN");
                    var srvyKndSeCd = row.getValue("SRVY_KND_SE_CD");
                    var evlMngSn = row.getValue("EVL_MNG_SN");
                    var consttId = row.getValue("CONSTT_ID");
                    
                    console.log(row.getValue("EVL_TRGT_SN"));
                    console.log(row.getValue("SRVY_KND_SE_CD"));
                    
                    if (rowIdx == "0") {
                        
                        console.log("colIndex == " + colIdx);
                        var vcNameOpt = new cpr.controls.Output("_optName" + colIdx);
                        vcNameOpt.value = row.getValue("CONSTT_NM_ENCPT");
                        vcNameOpt.style.css({
                            "text-align": "center",
                            "font-weight": "bold"
                        });
                        
                        vcGrpForm.addChild(vcNameOpt, {
                        	"rowIndex" : 0,
                        	"colIndex" : colIdx + 1
                        });
                        
                    }
                    
                    if (row.getValue("EVL_SUM_SCORE") == "") {
                        
                        var vcWriteBtn = new cpr.controls.Button("_btnWrite" + colIdx);
                        vcWriteBtn.value = "작성";
                        vcWriteBtn.style.addClass("btn-title");
                        
                        vcWriteBtn.addEventListener("click", function(e){
                            
                            var vaPopTitle;
                            var initValue = {
                                APRAI_MNG_DTL_SN : app.lookup("dsEvlSeMngInq").getValue(0, "APRAI_MNG_DTL_SN"),
                                EVFO_MNG_SN : app.lookup("dsEvlSeMngInq").getValue(0, "EVFO_MNG_SN"),
                                APRAI_ID : app.lookup("dsEvlSeMngInq").getValue(0, "APRAI_ID"),
                                SRVY_KND_SE_CD : srvyKndSeCd,
                                PIVOT_COL : srvyKndSeCd,
                                EVL_MNG_SN : evlMngSn,
                                EVL_TRGT_SN : evlTrgtSn,
                                CONSTT_ID : consttId
                            };
                            
                            if (each == "01") {
                                vaPopTitle = "채팅상담 수행 적절성 평가표";
                            } else if (each == "02") {
                                vaPopTitle = "게시판상담 수행 적절성 평가표";
                            } else if (each == "03") {
                                vaPopTitle = "메신저상담 수행 적절성 평가표";
                            }
                            
                            util.Dialog.open(app, "app/couns/mngr/consultantabltymng/flfmtRlvneEvl_dtl", vaPopTitle, 940, 760, function(){
                                
                            }, initValue);
                            
                        });
                        
                        vcGrpForm.addChild(vcWriteBtn, {
                        	"rowIndex" : rowIdx + 1,
                            "colIndex" : colIdx + 1,
                            "horizontalAlign": "center",
                            "verticalAlign": "center",
                            "width": 40,
                            "height" : 20
                        });
                        
                    } else {
                        
                        var vcScoreOpt = new cpr.controls.Output("_optScore" + colIdx);
                        vcScoreOpt.value = row.getValue("EVL_SUM_SCORE");
                        vcScoreOpt.style.css({
                            "text-align" : "center"
                        });
                        
                        vcScoreOpt.addEventListener("mouseenter", function(e){
                            
                            vcScoreOpt.style.css("font-weight", "bold");
                            
                        });
                        
                        vcScoreOpt.addEventListener("mouseleave", function(e){
                            vcScoreOpt.style.css("font-weight", "");
                        });
                        
                        vcScoreOpt.addEventListener("click", function(e){
                            
                            var vaPopTitle;
                            var initValue = {
                                APRAI_MNG_DTL_SN : app.lookup("dsEvlSeMngInq").getValue(0, "APRAI_MNG_DTL_SN"),
                                EVFO_MNG_SN : app.lookup("dsEvlSeMngInq").getValue(0, "EVFO_MNG_SN"),
                                APRAI_ID : app.lookup("dsEvlSeMngInq").getValue(0, "APRAI_ID"),
                                SRVY_KND_SE_CD : srvyKndSeCd,
                                PIVOT_COL : srvyKndSeCd,
                                EVL_MNG_SN : evlMngSn,
                                EVL_TRGT_SN : evlTrgtSn,
                                CONSTT_ID : consttId
                            };
                            
                            if (each == "01") {
                                vaPopTitle = "채팅상담 수행 적절성 평가표";
                            } else if (each == "02") {
                                vaPopTitle = "게시판상담 수행 적절성 평가표";
                            } else if (each == "03") {
                                vaPopTitle = "메신저상담 수행 적절성 평가표";
                            }
                            
                            util.Dialog.open(app, "app/couns/mngr/consultantabltymng/flfmtRlvneEvl_dtl", vaPopTitle, 940, 760, function(){
                                
                            }, initValue);
                            
                        });
                        
                        vcGrpForm.addChild(vcScoreOpt, {
                            "rowIndex" : rowIdx + 1,
                            "colIndex" : colIdx + 1
                        });
                        
                    }
                	
                });
                
//                voColumnArr.forEach(function(userid, colIdx){
//                
//                    var vaFirstRow = vsDsEvlWrtList.findFirstRow("CONSTT_ID == '" + userid + "'");
//                    
//                    var vcNameOpt = new cpr.controls.Output("_optName" + colIdx);
//                    vcNameOpt.value = vaFirstRow.getValue("CONSTT_NM_ENCPT");
//                    vcNameOpt.style.css({
//                        "text-align": "center",
//                        "font-weight": "bold"
//                    });
//                    
//                    vcGrpForm.addChild(vcNameOpt, {
//                        "rowIndex": 0,
//                        "colIndex": colIdx + 1
//                    });
//                    
//                    var vaTargetRows = vsDsEvlWrtList.findAllRow("CONSTT_ID == '" + userid + "'");
//                    
//                    vaTargetRows.forEach(function(row){
//                        
//                    });
//                    
//                });
            	
            });
            //            var vcCnt = new cpr.controls.Output();
            //            vcCnt.userAttr("count", "60점");
            //            vcCnt.userAttr("type", "채팅");
            //            vcCnt.userAttr("user", "박승희");
            //            
            //            vcCnt.addEventListener("click", function(e){
            //                var vcOpt = e.control;
            //                var vctype = vcCnt.userAttr("count");
            //                
            //            });            
            
        })(vcGrpForm);
        
        vcHghrkGrp.addChild(vcGrpForm, {
            "autoSize": "both"
        });
    }
    
    util.Control.redraw(app, "grpData");
    
}