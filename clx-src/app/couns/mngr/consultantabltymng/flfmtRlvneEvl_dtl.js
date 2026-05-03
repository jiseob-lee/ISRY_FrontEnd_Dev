/************************************************
 * @파일명 : aprslMng_chat_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 5:29:04
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var sSrvtCd = ""; //설문종류구분코드
var sEvlTrgtSn = "";
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subRelevaEvlBassInfo", function(pbSuccess){
        if(pbSuccess) {
            //조회 서브미션 호출
            util.Submit.send(app, "subRelevaEvlList", function(pbSuccess){
                if(pbSuccess) {
//                    var dsEvlInfo = app.lookup("dmRelevaEvlBassInfo");
//                    var dsEvlList = app.lookup("dsRelevaEvlList");
                }
            });
    
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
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
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    console.log("voInitValue 111 ::::: " + voInitValue["SRVY_KND_SE_CD"]);
    console.log("voInitValue 222 ::::: " + voInitValue["EVL_TRGT_SN"]);
    console.log("voInitValue 333 ::::: " + voInitValue["EVL_MNG_SN"]);
    console.log("voInitValue 444 ::::: " + voInitValue["PIVOT_COL"]);
    console.log("voInitValue 555 ::::: " + voInitValue["APRAI_ID"]);
    console.log("voInitValue 666 ::::: " + voInitValue["APRAI_MNG_DTL_SN"]);
    console.log("voInitValue 888 ::::: " + voInitValue["CONSTT_ID"]);
    console.log("voInitValue 999 ::::: " + voInitValue["EVFO_MNG_SN"]);
    
    sSrvtCd = voInitValue["SRVY_KND_SE_CD"];
    sEvlTrgtSn = voInitValue["EVL_TRGT_SN"];    
    
    if(voInitValue){
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);           // 평가지관리일련번호
//        dmSearch.setValue("APRAI_ID", voInitValue["APRAI_ID"]);                 // 평가자아이디
        dmSearch.setValue("CONSTT_ID", voInitValue["CONSTT_ID"]);               // 상담자아이디
        dmSearch.setValue("APRAI_MNG_DTL_SN", voInitValue["APRAI_MNG_DTL_SN"]);
        dmSearch.setValue("EVL_MNG_SN", voInitValue["EVL_MNG_SN"]);            
           
        // 조회 서브미션 호출
        util.Submit.send(app, "subRelevaEvlBassInfo", function(pbSuccess){
            if(pbSuccess){
                
                dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);
                dmSearch.setValue("PRVSON_NM"  , voInitValue["PIVOT_COL"]);
                dmSearch.setValue("EVL_TRGT_SN"  ,voInitValue["EVL_TRGT_SN"]);
                 // 조회 서브미션 호출
                util.Submit.send(app, "subRelevaEvlList", function(pbSuccess){
                    if(pbSuccess){
                        //조회되었습니다.
                        util.Msg.notify(app, "INF-M001");
                        util.Control.redraw(app, "grp1");
                        util.Control.redraw(app, "grp2");                                        
                    }
                });           
            }
        });
        
    }
}

///*
// * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtnReviseClick(e){
//    var btnRevise = e.control;
//    
//    var TabVal = app.lookup("tab1");
//    var UpdVal = TabVal.getTabItemByID(2);
//    
//    app.lookup("grp1").getLayout().setRowVisible(0, false);
//    
//    TabVal.setSelectedTabItem(UpdVal);
//    app.lookup("btnRevise2").visible = true;
//    app.lookup("btnRevise").visible = false;
//    app.lookup("btnClose").visible = false;
//}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close();
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    app.close();    
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장버튼
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grd2", "MSG")) return false;    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grd2")) return false;
    
    var dmRelevaEvlBassInfo = app.lookup("dmRelevaEvlBassInfo");   
    dmRelevaEvlBassInfo.setValue("EVL_TRGT_SN", sEvlTrgtSn);
    
    dmRelevaEvlBassInfo.setValue("SRVY_KND_SE_CD", sSrvtCd);
    
//    if(sSrvtCd == "채팅"){
//        dmRelevaEvlBassInfo.setValue("SRVY_KND_SE_CD", "01");            
//    }else if(sSrvtCd == "게시판"){
//        dmRelevaEvlBassInfo.setValue("SRVY_KND_SE_CD", "02");
//    }else if(sSrvtCd == "메신저"){
//        dmRelevaEvlBassInfo.setValue("SRVY_KND_SE_CD", "03");
//    }
    
/////////////////////////////////////////////////////////////////////    
//    var objGrd    = app.lookup("grd2");
//    var arr = [];
//    var vnRowData = objGrd.getSelectedRow().getRowData();
//    arr.push(vnRowData);
//    var oRow = objGrd.getSelectedRowIndex();
//    
//    var voDsMapList = app.lookup("dsRelevaEvlList");
////    var dmRelevaEvlBassInfo = app.lookup("dmRelevaEvlBassInfo");
//    
//    for(var i=0; i<oRow; i++){
//        console.log("dsRelevaEvlList 000::::::::::: " + app.lookup("dsRelevaEvlList").getValue(oRow, "CHK"));
//        console.log("dsRelevaEvlList 111::::::::::: " + app.lookup("dsRelevaEvlList").getValue(oRow, "CHKLST_GROUP_SN")); 
//        console.log("dsRelevaEvlList 222::::::::::: " + app.lookup("dsRelevaEvlList").getValue(oRow, "EVL_TRGT_SN"));
//        console.log("dsRelevaEvlList 333::::::::::: " + app.lookup("dsRelevaEvlList").getValue(oRow, "EVL_MNG_SN"));            
//        voDsMapList.setValue(i, "CHKLST_GROUP_SN", app.lookup("dsRelevaEvlList").getValue(oRow, "CHKLST_GROUP_SN")); // 체크리스트그룹일련번호
//        voDsMapList.setValue(i, "EVL_TRGT_SN", app.lookup("dsRelevaEvlList").getValue(oRow, "EVL_TRGT_SN")); // 평가대상일련번호                 
//        voDsMapList.setValue(i, "EVL_MNG_SN", app.lookup("dsRelevaEvlList").getValue(oRow, "EVL_MNG_SN")); 
////        dmRelevaEvlBassInfo.setValue(i, "CHKLST_GROUP_SN", app.lookup("dsRelevaEvlList").getValue(oRow, "CHKLST_GROUP_SN")); 
//    }
//    
//    // 저장 서브미션 호출
//    util.Submit.send(app, "subSaveEvlMngList", function(pbSuccess){
//        if(pbSuccess){
//            util.Msg.notify(app, "INF-M000", "등록 되었습니다.");
//        }
//    });

/////////////////////////////////////////////////////////////////////
     
    // 저장 서브미션 호출
    util.Submit.send(app, "subSaveEvlMng", function(pbSuccess){
        if(pbSuccess){
            
            /////////////////////////////////////////////////////////////////////    
            var objGrd    = app.lookup("grd2");
            var arr = [];
            var vnRowData = objGrd.getSelectedRow().getRowData();
            arr.push(vnRowData);
            var oRow = objGrd.getSelectedRowIndex();
            
            var voDsMapList = app.lookup("dsRelevaEvlList");
        //    var dmRelevaEvlBassInfo = app.lookup("dmRelevaEvlBassInfo");
            
            for(var i=0; i<voDsMapList.getRowCount(); i++){
                console.log("dsRelevaEvlList 000::::::::::: " +  app.lookup("dmRelevaEvlBassInfo").getValue("EVL_TRGT_SN"));
                console.log("dsRelevaEvlList 111::::::::::: " +  app.lookup("dmRelevaEvlBassInfo").getValue("EVL_MNG_SN"));
                console.log("dsRelevaEvlList 222::::::::::: " +  app.lookup("dmRelevaEvlBassInfo").getValue("EVFO_MNG_SN"));
                 
                voDsMapList.setValue(i, "CHKLST_GROUP_SN", app.lookup("dsRelevaEvlList").getValue(i, "CHKLST_GROUP_SN")); // 체크리스트그룹일련번호                
                voDsMapList.setValue(i, "CHKLST_RSPNS_SN", app.lookup("dsRelevaEvlList").getValue(i, "CHKLST_RSPNS_SN")); // 체크리스트응답일련번호
//                voDsMapList.setValue(i, "EVFO_MNG_SN", app.lookup("dsRelevaEvlList").getValue(i, "EVFO_MNG_SN"));       // 평가지관리일련번호
                voDsMapList.setValue(i, "EVFO_MNG_SN", app.lookup("dmRelevaEvlBassInfo").getValue("EVFO_MNG_SN"));        // 평가지관리일련번호
//                voDsMapList.setValue(i, "EVL_TRGT_SN", app.lookup("dsRelevaEvlList").getValue(i, "EVL_TRGT_SN")); 
//                voDsMapList.setValue(i, "EVL_MNG_SN", app.lookup("dsRelevaEvlList").getValue(i, "EVL_MNG_SN"));
                voDsMapList.setValue(i, "EVL_TRGT_SN", app.lookup("dmRelevaEvlBassInfo").getValue("EVL_TRGT_SN")); 
                voDsMapList.setValue(i, "EVL_MNG_SN", app.lookup("dmRelevaEvlBassInfo").getValue("EVL_MNG_SN"));

            }
            
            // 저장 서브미션 호출
            util.Submit.send(app, "subSaveEvlMngList", function(pbSuccess){
                if(pbSuccess){
                    util.Msg.notify(app, "INF-M000", "등록 되었습니다.");
                }
            });
        
        /////////////////////////////////////////////////////////////////////
            
            
            doList("save");
        }
    });
    
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 * 체크박스 
 */
function onCbx1ValueChange(e){
    var cbx1 = e.control;
    
    var sAtendDayCnt = 0; // 총점
    var dsRelevaEvlList = app.lookup("dsRelevaEvlList");    
    for(var i=0; i<dsRelevaEvlList.getRowCount(); i++) {
        if(dsRelevaEvlList.getValue(i,"CHK") == "true"){
            sAtendDayCnt += cpr.utils.Util.toNumber(dsRelevaEvlList.getValue(i,"CHKLST_SCORE")) 
        }
    }
        
   app.lookup("dmRelevaEvlBassInfo").setValue("EVL_SUM_SCORE", sAtendDayCnt);
   util.Control.redraw(app, "opt8");
}

/*
 * 체크 박스에서 before-value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onCbx1BeforeValueChange(e){
    var cbx1 = e.control;
    
    /*
     * 각 평가항목(CHKLST_GROUP_SN)에 하나의 CheckBox만 선택될 수 있도록 하는 함수
     */
    var IsTrue = true;
    var vsTrueQuestSn = "";
    
    var vcGrd2 = app.lookup("grd2");
    var dsEvlList = app.lookup("dsRelevaEvlList");
    
    
    var vsGrdIndex = vcGrd2.getSelectedRowIndex();
    var vsChkGroupSn = dsEvlList.getValue(vsGrdIndex, "CHKLST_GROUP_SN");
    
//    console.log("Index ::: " + vsGrdIndex);
//    console.log("CHKLST_GROUP_SN ::: " + vsChkGroupSn);
    
    var dsGroupFindList = dsEvlList.findAllRow("CHKLST_GROUP_SN == " + vsChkGroupSn);
    dsGroupFindList.some(function(each){
//        console.log("CHKLST_QUEST_SN ::: " + each.getValue("CHK"));
        if (each.getValue("CHK") == "true") {
            IsTrue = true;
            vsTrueQuestSn = each.getValue("CHKLST_QUEST_SN");
        }
    });
    
    if (IsTrue) {
        dsEvlList.getRowDataRanged().some(function(each, idx){
            
            if (each.CHKLST_QUEST_SN == vsTrueQuestSn) {
                dsEvlList.setValue(idx, "CHK", false);
            }
        });
    }
}
