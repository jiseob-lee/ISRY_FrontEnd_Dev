/************************************************
 * @파일명 : evlCrtrMng_upd.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 2:05:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-15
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
    
    //조회 서브미션 호출
    util.Submit.send(app, "subEvfoCrtrUpdateInq", function(pbSuccess){
        if(pbSuccess) {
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

///**
// * 데이터 저장 서브미션 호출
// */
//function doSave(){
//    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdId")) return false;
//    
//    // 저장 서브미션 호출
//    util.Submit.send(app, "subSave", function(pbSuccess){
//        if(pbSuccess){
//            doList("save");
//        }
//    });
//}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");    
    console.log("voInitValue 기준추가 111::::: " + voInitValue["CHKLST_QUEST_SN"]);
    console.log("voInitValue 기준추가 222::::: " + voInitValue["CHKLST_GROUP_SN"]);
    
    if(voInitValue){
        
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("CHKLST_QUEST_SN", voInitValue["CHKLST_QUEST_SN"]);      
        dmSearch.setValue("CHKLST_GROUP_SN", voInitValue["CHKLST_GROUP_SN"]);             
        // 조회 서브미션 호출
        util.Submit.send(app, "subEvfoCrtrUpdateInq", function(pbSuccess){
            if(pbSuccess){
                console.log("결과 111 ::::: " + app.lookup("dmEvfoCrtrUpdate").getValue("ABILIT_CN"));
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");                
                util.Control.redraw(app, "grpData");
            }
        });
    }
}

/*
 * "수정" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수정버튼
 */
function onBtn4Click(e){
    var btn4 = e.control;
    
    var voInitValue = app.getHostProperty("initValue");    
    console.log("수정버튼  111::::: " + voInitValue["CHKLST_QUEST_SN"]);        
       
    var dmEvfoAbilitUpdate = app.lookup("dmEvfoCrtrUpdate");            
        dmEvfoAbilitUpdate.setValue("CHKLST_QUEST_SN", voInitValue["CHKLST_QUEST_SN"]);  
        dmEvfoAbilitUpdate.setValue("CHKLST_GROUP_SN", voInitValue["CHKLST_GROUP_SN"]);        
        
    // 저장 서브미션 호출
    util.Submit.send(app, "subSaveEvfoCrtrUpdate", function(pbSuccess){
        if(pbSuccess){
            util.Msg.notify(app, "INF-M000", "수정 되었습니다.");
//            doList("save");
        }
    });
    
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
