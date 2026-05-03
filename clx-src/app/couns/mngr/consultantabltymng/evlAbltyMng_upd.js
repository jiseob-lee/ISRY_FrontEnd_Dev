/************************************************
 * @파일명 : evlAbltyMng_upd.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 1:56:30
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - 수정 : 2022. 6. 15. Cha.Yoon.Hee 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
//    //조회 서브미션 호출
//    util.Submit.send(app, "subEvfoAbilitUpdateInq", function(pbSuccess){
//        if(pbSuccess) {
//            if(psStatus == "save"){
//                //갱신된 데이터가 조회되었습니다.
//                util.Msg.notify(app, "INF-M005");
//            }else{
//                //조회되었습니다.
//                util.Msg.notify(app, "INF-M001");
//            }
//        }
//    });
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
    console.log("voInitValue 수정 ::::: " + voInitValue["EVFO_MNG_SN"]);
    
    if(voInitValue){
        
        // 조회 서브미션 호출
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess){
                var dmSearch = app.lookup("dmSearch");
                dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);        
                dmSearch.setValue("CHKLST_MNG_SN", voInitValue["CHKLST_MNG_SN"]);
                
                console.log("voInitValue 111 ::::: " + voInitValue["EVFO_MNG_SN"]);
                console.log("voInitValue 222 ::::: " + voInitValue["CHKLST_MNG_SN"]);
        
                // 조회 서브미션 호출
                util.Submit.send(app, "subEvfoAbilitUpdateInq", function(pbSuccess){
                    if(pbSuccess){
                        console.log("결과 111 ::::: " + app.lookup("dmEvfoAbilitUpdate").getValue("ABILIT_CN"));
        //                console.log("결과 222 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("EVL_GROUP_SE_CD"));
        //                console.log("결과 333 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("EVL_TME_SE_CD"));
        //                console.log("결과 444 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("BGNG_YMD"));
        //                console.log("결과 555 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("PRVSON_NM"));
        //                console.log("결과 666::::: " + app.lookup("dmEvlCnsttnReg").getValue("CHTT_WGHTVA_VALUE"));                
                        //조회되었습니다.
                        util.Msg.notify(app, "INF-M001");
                        
                        util.Control.redraw(app, "grpData");
                    }
                }); 
            }
        });        
    }
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기 버튼
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
     app.close();    
}

/*
 * "수정" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수정버튼
 */
function onBtn4Click(e){
    var btn4 = e.control;
    
    var voInitValue = app.getHostProperty("initValue");    
    console.log("수정버튼  111::::: " + voInitValue["CHKLST_MNG_SN"]);        
       
    var dmEvfoAbilitUpdate = app.lookup("dmEvfoAbilitUpdate");            
        dmEvfoAbilitUpdate.setValue("CHKLST_MNG_SN", voInitValue["CHKLST_MNG_SN"]);        
        
    // 저장 서브미션 호출
    util.Submit.send(app, "subSaveEvfoAbilitUpdate", function(pbSuccess){
        if(pbSuccess){
            util.Msg.notify(app, "INF-M000", "수정 되었습니다.");
        }
    });
    
}
