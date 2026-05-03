/************************************************
 * @파일명 : bbscrsIndvList.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 4. 29. 오후 1:41:10
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Cha.Yoon.Hee
 * - 디자인 : lee.sangtek 2022-06-10
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var oType = ""; // 연계상담게시판목록에서 넘겨받는 type
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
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
    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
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
    
    //연계상담 게시판 목록에서 전송한 데이터 받기
    var voInitValue = app.getHostProperty("initValue");
    var tab = voInitValue["tab"];           //탭번호
    var clienaId = voInitValue["clienaId"]; //내담자아이디
    var consttId = voInitValue["consttId"]; //상담원아이디
    console.log("consttId = "+consttId);
    util.DataMap.setValue(app, "dmDtlParam", "TAB", tab);
    util.DataMap.setValue(app, "dmDtlParam", "CLIENA_ID", clienaId);;
    util.DataMap.setValue(app, "dmDtlParam", "CONSTT_ID", consttId);
    
    console.log("tab ===>"+tab);
    
    doList();
}

/*
 * "Button" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    var idx = util.Grid.getIndex(app, "grdList");
    
    var initValue = 
    {
        bbscttNo    :   util.DataSet.getValue(app, "dsList", idx, "BBSCTT_ESNTAL_NO"),
        bbscttCd    :   util.DataSet.getValue(app, "dsList", idx, "BBSCTT_TYPE_SE_CD"),
        chroNo      :   util.DataSet.getValue(app, "dsList", idx, "CHRO_NO")
    }
    
    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsIndvDetail", "연계 상담 보기", 940, 760, function(){
        doList();
    }, initValue);
}

/*
 * "Button" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;    
    var idx = util.Grid.getIndex(app, "grdList");
    //연계상담 게시판 목록에서 전송한 데이터 받기    
    var voInitValue = app.getHostProperty("initValue");
    var tab = voInitValue["tab"];                                                           // 탭번호
    var bbscttTypeSeCd = util.DataSet.getValue(app, "dsList", idx, "BBSCTT_TYPE_SE_CD");    // 게시글 유형구분코드
    
    var initValue = { BBSCTT_ESNTAL_NO    :   ""
                      , BBSCTT_TYPE_SE_CD : ""
                      , CHRO_NO : ""
                      , type            :   "bbscrs" //연계상담페이지에서 상세화면 호출할때
                    }
    
    if (bbscttTypeSeCd == '24') { 
        initValue["CHRO_NO"] = util.DataSet.getValue(app, "dsList", idx, "CHRO_NO");
    }else{
        initValue["BBSCTT_ESNTAL_NO"] = util.DataSet.getValue(app, "dsList", idx, "BBSCTT_ESNTAL_NO");
        initValue["BBSCTT_TYPE_SE_CD"] = bbscttTypeSeCd;
    }
    
    
    // 채팅상세
    if (bbscttTypeSeCd == '24') {        
        util.Dialog.open(app, "app/couns/constt/chttmng/inqChacttDetail", "채팅내역 상세", 1300, 760, function(){
            
        }, initValue);
        
    }else if (bbscttTypeSeCd == '35') { // 아웃리치
        util.Dialog.open(app, "app/couns/constt/bbsout/bbsoutDetail2", "아웃리치게시판 상세", 940, 760, function(){
            
        }, initValue);
    }else if (bbscttTypeSeCd == '05') { // 비밀상세        
        util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbscttDetail2", "비밀게시판 상세", 1300, 760, function(){
            
        }, initValue);                            
    }else if(bbscttTypeSeCd == '01'){ // 솔로봇 상세
        util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbssolDetail2", "솔로봇게시판 상세", 1300, 760, function(){
            
        }, initValue);
        
    }else if(bbscttTypeSeCd == '31'){ //네이버상세        
        util.Dialog.open(app, "app/couns/constt/bbsnav/bbsnavDetail2", "네이버게시판 상세", 940, 760, function(){
            
        }, initValue);
        
    }else if(bbscttTypeSeCd == '18'){ // 오픈채팅 상세        
        util.Dialog.open(app, "app/couns/constt/bbsnav/bbsnavDetail2", "오픈채팅 상세", 940, 760, function(){
            
        }, initValue);                    
    }
}

/*
 * "목록" 버튼(btnList2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnList2Click(e){
    var btnList2 = e.control;
    app.close();
}
