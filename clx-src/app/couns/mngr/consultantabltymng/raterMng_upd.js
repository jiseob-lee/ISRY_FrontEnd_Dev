/************************************************
 * @파일명 : raterMng_upd.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 2:33:28
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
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
    util.Submit.send(app, "subApraiList", function(pbSuccess){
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
    console.log("voInitValue 기준추가 111::::: " + voInitValue["EVFO_MNG_SN"]);
    console.log("voInitValue 기준추가 222::::: " + voInitValue["APRAI_MNG_DTL_SN"]);
    
    if(voInitValue){
        
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);      
        dmSearch.setValue("APRAI_MNG_DTL_SN", voInitValue["APRAI_MNG_DTL_SN"]); 
        
        // 조회 서브미션 호출
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess){
//                //조회되었습니다.
//                util.Msg.notify(app, "INF-M001");
                util.Control.redraw(app, "grp1");
            }
        });  
              
        // 조회 서브미션 호출
        util.Submit.send(app, "subApraiList", function(pbSuccess){
            if(pbSuccess){
//                //조회되었습니다.
//                util.Msg.notify(app, "INF-M001");
                util.Control.redraw(app, "grp1");
            }
        });
                    
        // 조회 서브미션 호출
        util.Submit.send(app, "subMngrApraiUpdateInq", function(pbSuccess){
            if(pbSuccess){                
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");                
                util.Control.redraw(app, "grpData");
            }
        });
    }
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    var voInitValue = app.getHostProperty("initValue");
    
    var vcGrp1Layout = app.lookup("grp1").getLayout();
    
//    console.log("modmodmodmodmodmod 111 ::::: " + voInitValue["mod"]);
    
    if(voInitValue["mod"] == "GerUpd"){
        vcGrp1Layout.setRowVisible(2, false);
        vcGrp1Layout.setRowVisible(3, false);
        vcGrp1Layout.setRowVisible(4, false);
    }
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
 * "수정" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수정버튼
 */
function onBtn4Click(e){
    var btn4 = e.control;
    
    var dmMngrApraiUpdate = app.lookup("dmMngrApraiUpdate");    
        dmMngrApraiUpdate.setValue("EVFO_MNG_SN", app.lookup("dmSearch").getValue("EVFO_MNG_SN"));
        dmMngrApraiUpdate.setValue("APRAI_NM_ENCPT", app.lookup("cmb2").text);
        
        console.log("이름 111::::: " + app.lookup("dmMngrApraiUpdate").getValue("APRAI_ID"));
        console.log("이름 222::::: " + app.lookup("cmb2").text);
        
    // 저장 서브미션 호출
    util.Submit.send(app, "subSaveMngrAprai", function(pbSuccess){
        if(pbSuccess){
            util.Msg.notify(app, "INF-M000", "수정 되었습니다.");
//            doList("save");
        }
    });
    
}
